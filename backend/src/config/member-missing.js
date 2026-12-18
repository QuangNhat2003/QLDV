export function memberMissing(v) {
  return v == null || /^(?:[-–—]+|không|khong)?$/iu.test(String(v).trim().normalize('NFC'));
}
export const memberExportValue = v => memberMissing(v) ? 'Không' : v;
export function normalizeMemberInput(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return value;
  const result = {...value};
  for (const k of ['hometown','permanent_address','service_rank_position','police_join_date','education_level','political_level','it_language','party_join_date','talents','csnv_exam','csnv_graduation','csnv_aspiration','date_of_birth','union_join_date','blood_group','phone']) {
    if (Object.hasOwn(result,k) && memberMissing(result[k])) result[k] = null;
  }
  return result;
}
