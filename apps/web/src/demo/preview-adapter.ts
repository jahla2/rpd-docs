import { samples, getSample, sampleJson } from './fixtures.ts';

// Explicitly local adapter. No network, credentials, storage, or live API fallback.
export const previewAdapter = {
 listSamples(){return samples.map(({id,name})=>({id,name}))},
 readSample(id:string){
  const source=getSample(id);
  return {...source,fields:source.fields.map(field=>({...field}))};
 },
 serialize:sampleJson,
};
