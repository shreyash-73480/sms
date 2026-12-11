export const services=['marketing','housekeeping','tourism','agro','hospitality'];
export function validate(body) {
  const limits={name:120,email:160,phone:30,service:30,message:3000,website:100};
  if(!body||typeof body!=='object')return null;
  const v={};for(const [key,limit] of Object.entries(limits)){if(key==='website'&&body[key]===undefined){v[key]='';continue}if(typeof body[key]!=='string'||body[key].length>limit)return null;v[key]=body[key].trim()}
  if(v.website||v.name.length<2||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email)||!/^\+?[\d ().-]{7,30}$/.test(v.phone)||v.phone.replace(/\D/g,'').length<7||v.phone.replace(/\D/g,'').length>15||!services.includes(v.service)||v.message.length<10)return null;
  delete v.website;return v
}
