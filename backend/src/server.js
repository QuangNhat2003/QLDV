import 'dotenv/config';
import express from 'express';
import session from 'express-session';
import MySQLStoreFactory from 'express-mysql-session';
import helmet from 'helmet';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { pool } from './config/db.js';
import { sameOriginGuard } from './middleware/security.js';
import authRoutes from './routes/auth.js';
import memberRoutes from './routes/members.js';
import overviewRoutes from './routes/overview.js';
import chiDoanRoutes from './routes/chi-doans.js';
import activityRoutes from './routes/activities.js';
import userRoutes from './routes/users.js';
import participationRoutes from './routes/participation.js';
import trainingRoutes from './routes/training.js';
import evaluationRoutes from './routes/evaluations.js';
import phase4Reports from './routes/phase4-reports.js';
import reportRoutes from './routes/reports.js';
const required = ['SESSION_SECRET','DB_USER','DB_PASSWORD'];
for (const key of required) if (!process.env[key] || process.env[key].includes('CHANGE_ME')) throw new Error(`Thiếu cấu hình an toàn: ${key}`);
const app=express();
const MySQLStore=MySQLStoreFactory(session);
const sessionStore=new MySQLStore({
  host:process.env.DB_HOST||'127.0.0.1',port:Number(process.env.DB_PORT||3306),user:process.env.DB_USER,password:process.env.DB_PASSWORD,database:process.env.DB_NAME||'qldv_cscd',
  createDatabaseTable:true,clearExpired:true,checkExpirationInterval:900000,expiration:8*60*60*1000
});
app.disable('x-powered-by');
app.set('trust proxy', process.env.TRUST_PROXY === '1' ? 1 : false);
app.use(helmet({contentSecurityPolicy: process.env.NODE_ENV==='production' ? undefined : false}));
app.use(express.json({limit:'12mb'}));
app.use(session({name:'qldv.sid',secret:process.env.SESSION_SECRET,resave:false,saveUninitialized:false,store:sessionStore, rolling:true,cookie:{httpOnly:true,sameSite:'strict',secure:process.env.NODE_ENV==='production',maxAge:8*60*60*1000}}));
app.use(sameOriginGuard);
app.get('/api/health',async(_req,res)=>{try{await pool.query('SELECT 1');res.json({status:'ok'});}catch{res.status(503).json({status:'unavailable'});}});
app.use('/api/auth',authRoutes);
app.use('/api/overview',overviewRoutes);
app.use('/api/members',memberRoutes);
app.use('/api/chi-doans',chiDoanRoutes);
app.use('/api/activities',activityRoutes);
app.use('/api/users',userRoutes);
app.use('/api/reports',reportRoutes);
app.use('/api/participation',participationRoutes);
app.use('/api/training',trainingRoutes);
app.use('/api/evaluations',evaluationRoutes);
app.use('/api/phase4-reports',phase4Reports);
const __dirname=path.dirname(fileURLToPath(import.meta.url));
const frontendDist=path.resolve(__dirname,'../../frontend/dist');
if(process.env.NODE_ENV==='production'){
  app.use(express.static(frontendDist,{index:false,fallthrough:true}));
  app.get('*',(req,res)=>res.sendFile(path.join(frontendDist,'index.html')));
}
app.use((err,_req,res,_next)=>{console.error('[server-error]',err?.message||'unknown');res.status(500).json({message:'Có lỗi hệ thống. Vui lòng liên hệ quản trị viên.'});});
const port=Number(process.env.PORT||3000);
app.listen(port,process.env.HOST || '127.0.0.1',()=>console.log(`QLĐV-CSCĐ API listening on ${port}`));
