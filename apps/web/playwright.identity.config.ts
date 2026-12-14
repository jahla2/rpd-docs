import {defineConfig} from '@playwright/test';
import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';
const unified=process.env.RPD_UNIFIED_TEST==='1';
const local=Object.fromEntries(readFileSync(resolve(process.cwd(),unified?'../../.env.unified':'../../.env.identity'),'utf8').split(/\r?\n/).filter(Boolean).map(line=>line.split('=',2)));
const env={RPD_LOCAL_BFF:'synthetic',RPD_CUSTOMER_CLIENT_SECRET:local.RPD_CUSTOMER_CLIENT_SECRET,RPD_WORKFORCE_CLIENT_SECRET:local.RPD_WORKFORCE_CLIENT_SECRET};
export default defineConfig({
 testDir:'./identity-tests',testMatch:'bff.spec.ts',workers:1,retries:0,reporter:'list',timeout:90000,
 use:{baseURL:'http://127.0.0.1:3000',trace:'off',screenshot:'off',video:'off',actionTimeout:15000,navigationTimeout:15000},
 ...(unified?{}:{webServer:{command:'npm run start -- --hostname 127.0.0.1',url:'http://127.0.0.1:3000/login',env,reuseExistingServer:false,timeout:120000,stdout:'ignore',stderr:'ignore'}})
});
