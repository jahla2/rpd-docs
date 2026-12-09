import {describe,it} from 'node:test';
import assert from 'node:assert/strict';
import {workspaceDestinations,findWorkspaceDestination,isWorkspacePreviewPath,searchWorkspace} from '../src/features/workspace/navigation.ts';
describe('workspace preview registry',()=>{
 it('contains unique registered paths and keeps public API docs separate',()=>{
  assert.equal(new Set(workspaceDestinations.map(item=>item.path)).size,workspaceDestinations.length);
  for(const item of workspaceDestinations){assert.equal(findWorkspaceDestination(item.path),item);assert.equal(isWorkspacePreviewPath(item.path),item.path!=='/docs')}
  for(const path of ['/','/app/unknown','/app/documents/secret','/application','/dev/components'])assert.equal(isWorkspacePreviewPath(path),false);
 });
 it('searches local page metadata without implying document search',()=>{
  assert.equal(searchWorkspace('   ').length,0);assert.equal(searchWorkspace('SCHEMA STUDIO')[0]?.path,'/app/schemas');assert.ok(searchWorkspace('Finance').some(item=>item.path==='/app/datasets'));assert.equal(searchWorkspace('not-a-module').length,0);
 });
});
