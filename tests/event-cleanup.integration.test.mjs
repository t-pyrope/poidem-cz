import assert from 'node:assert/strict';
import {test} from 'node:test';
import pg from 'pg';
import nextEnv from '@next/env';
import {deletePastEventsSql} from '../lib/event-cleanup.mjs';
nextEnv.loadEnvConfig(process.cwd());

test('cleanup retains fourteen days and ongoing events, cascades prices independently of session timezone', {skip:!process.env.DATABASE_URL}, async()=>{
 const client=new pg.Client({connectionString:process.env.DATABASE_URL,connectionTimeoutMillis:10000});
 await client.connect();
 try {
  // Temporary tables shadow production tables only on this connection.
  await client.query('BEGIN');
  await client.query('CREATE TEMP TABLE events(id text primary key,date timestamp not null,end_date timestamp) ON COMMIT DROP');
  await client.query('CREATE TEMP TABLE event_prices(event_id text REFERENCES events(id) ON DELETE CASCADE) ON COMMIT DROP');
  for(const zone of ['UTC','America/Los_Angeles','Europe/Prague']){
   await client.query("SELECT set_config('TimeZone',$1,true)",[zone]);
   await client.query('TRUNCATE events CASCADE');
   await client.query(`WITH cutoff AS (SELECT ((CURRENT_TIMESTAMP AT TIME ZONE 'Europe/Prague')::date - 14)::timestamp AS t)
    INSERT INTO events SELECT 'old',t-interval '1 second',NULL::timestamp FROM cutoff
    UNION ALL SELECT 'boundary',t,NULL FROM cutoff
    UNION ALL SELECT 'recent',t+interval '1 day',NULL FROM cutoff
    UNION ALL SELECT 'ongoing',t-interval '30 days',t+interval '15 days' FROM cutoff
    UNION ALL SELECT 'ended-old',t-interval '30 days',t-interval '1 second' FROM cutoff
    UNION ALL SELECT 'ended-boundary',t-interval '30 days',t FROM cutoff
    UNION ALL SELECT 'future',t+interval '30 days',NULL FROM cutoff`);
   await client.query('INSERT INTO event_prices SELECT id FROM events');
   const result=await client.query(deletePastEventsSql);
   assert.equal(result.rowCount,2,zone);
   const remaining=(await client.query('SELECT id FROM events ORDER BY id')).rows.map(x=>x.id);
   assert.deepEqual(remaining,['boundary','ended-boundary','future','ongoing','recent'],zone);
   assert.equal((await client.query('SELECT count(*)::int AS n FROM event_prices')).rows[0].n,5);
  }
  await client.query('ROLLBACK');
 }finally{await client.end();}
});
