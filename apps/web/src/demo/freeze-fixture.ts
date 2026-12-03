// For plain, acyclic synthetic fixture objects and arrays only.
// Freeze the shared source; sessions must create their own working copies.
export function freezeFixture<T>(value:T):T{
 if(value!==null&&typeof value==='object'){
  for(const child of Object.values(value))freezeFixture(child);
  Object.freeze(value);
 }
 return value;
}
