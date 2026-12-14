export const topics=['Sales and product evaluation','Technical integration','Private deployment','General question'] as const;
export type Topic=typeof topics[number];
export const demoIdentity={name:'Sample User',email:'sample@example.invalid',company:'Example Company'} as const;
export const demoMessages=[
 {id:'none',label:'Select a synthetic inquiry',text:''},
 {id:'volume',label:'Document processing volume',text:'Our fictional accounts team would like to evaluate invoice extraction for sample documents.'},
 {id:'api',label:'API integration',text:'Our fictional engineering team would like to explore structured JSON and API integration.'},
 {id:'deployment',label:'Private deployment',text:'Our fictional organization is interested in evaluating local deployment options.'}
] as const;
export type MessageId=typeof demoMessages[number]['id'];
export function validateInquiry(topic:string,message:string,consent:boolean):Partial<Record<'topic'|'message'|'consent',string>>{
 const errors:Partial<Record<'topic'|'message'|'consent',string>>={};
 if(!topics.some(t=>t===topic))errors.topic='Choose an inquiry topic.';
 if(!demoMessages.some(m=>m.id===message&&m.id!=='none'))errors.message='Choose a synthetic inquiry.';
 if(!consent)errors.consent='Confirm that this is a local demonstration.';
 return errors;
}
