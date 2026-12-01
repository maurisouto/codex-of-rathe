// Start local PostgreSQL (persistent data dir) and apply repo migrations in order.
const { execFileSync } = require('child_process');
const fs = require('fs'), path = require('path');
const { Client } = require(process.env.HOME + '/work/node_modules/pg');
const BIN = '/sessions/rcw-01eedgpcysnzejt3uhh23vhe/pg/node_modules/@embedded-postgres/linux-x64/native/bin', DIR = process.env.HOME + '/pt/pgdata';
module.exports.startDb = async function startDb() {
  if (!fs.existsSync(DIR + '/PG_VERSION')) {
    fs.writeFileSync('/tmp/pgpw', 'postgres');
    execFileSync(BIN + '/initdb', ['-D', DIR, '-U', 'postgres', '--pwfile=/tmp/pgpw', '-A', 'md5'], { stdio: 'ignore' });
  }
  try { execFileSync(BIN + '/pg_ctl', ['-D', DIR, 'status'], { stdio: 'ignore' }); }
  catch { execFileSync(BIN + '/pg_ctl', ['-D', DIR, '-l', DIR + '/../pg.log', '-o', '-p 54329 -k /tmp', '-w', 'start'], { stdio: 'ignore' }); }
  const admin = new Client({ connectionString: 'postgresql://postgres:postgres@127.0.0.1:54329/postgres' });
  await admin.connect();
  if (!(await admin.query("select 1 from pg_database where datname='codex'")).rowCount) await admin.query('create database codex');
  await admin.end();
  const c = new Client({ connectionString: 'postgresql://postgres:postgres@127.0.0.1:54329/codex' });
  await c.connect();
  await c.query('create table if not exists _applied (name text primary key)');
  const root = process.env.HOME + '/work/apps/api/prisma/migrations';
  for (const m of fs.readdirSync(root).filter(n => fs.statSync(path.join(root, n)).isDirectory()).sort()) {
    if ((await c.query('select 1 from _applied where name=$1', [m])).rowCount) continue;
    await c.query(fs.readFileSync(path.join(root, m, 'migration.sql'), 'utf8'));
    await c.query('insert into _applied values ($1)', [m]);
    console.log('applied', m);
  }
  await c.end();
};
module.exports.stopDb = () => { try { execFileSync(BIN + '/pg_ctl', ['-D', DIR, '-m', 'fast', 'stop'], { stdio: 'ignore' }); } catch {} };
if (require.main === module) module.exports.startDb().then(() => { console.log('db ok'); module.exports.stopDb(); }).catch(e => { console.error(e.message); module.exports.stopDb(); process.exit(1); });
