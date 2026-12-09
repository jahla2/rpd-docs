import {describe,it} from 'node:test';
import assert from 'node:assert/strict';
import {dashboardFixtures,demoWorkspaces,dashboardStatuses,summarizeDashboard} from '../src/demo/dashboard.ts';
describe('synthetic dashboard aggregation',()=>{
 it('reconciles document totals, series, status counts and page usage in each period',()=>{
  for(const workspace of demoWorkspaces)for(const range of [7,30] as const){
   const d=summarizeDashboard(workspace,range),source=dashboardFixtures[workspace].filter(x=>x.day>=d.start&&x.day<=d.end);
   assert.equal(d.total,source.length);assert.equal(d.series.length,range);assert.equal(d.series.reduce((sum,x)=>sum+x.count,0),d.total);assert.equal(dashboardStatuses.reduce((sum,status)=>sum+d.counts[status],0),d.total);assert.equal(d.pages,source.reduce((sum,x)=>sum+x.pages,0));
   for(const status of dashboardStatuses)assert.equal(d.counts[status],source.filter(x=>x.status===status).length);
   assert.ok(d.recent.every(x=>x.day>=d.start&&x.day<=d.end));assert.deepEqual(d.jobs.map(j=>j.document),d.recent.map(x=>x.id));
  }
 });
 it('isolates workspace and range results and freezes source fixtures',()=>{
  const finance=summarizeDashboard('demo-finance',7),operations=summarizeDashboard('demo-operations',7);
  assert.ok(finance.recent.every(x=>x.id.startsWith('FIN-')));assert.ok(operations.recent.every(x=>x.id.startsWith('OPS-')));
  assert.ok(summarizeDashboard('demo-finance',30).total>finance.total);assert.ok(Object.isFrozen(dashboardFixtures['demo-finance'][0]));
  finance.recent[0].name='changed';assert.notEqual(summarizeDashboard('demo-finance',7).recent[0].name,'changed');
 });
});
