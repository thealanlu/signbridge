import { createClient } from '@supabase/supabase-js';
import { catalog } from '../app/catalog';
const client = createClient(SB_URL, SB_KEY);
let account = '',
  queue = Promise.resolve();
async function check(result) {
  if (result.error) throw result.error;
  return result.data;
}
window.sbCloud = {
  watch(callback) {
    let generation = 0;
    const {
      data
    } = client.auth.onAuthStateChange((event, session) => {
      const id = session?.user.id || '';
      if (event === 'TOKEN_REFRESHED' || id && account === id) return;
      account = id;
      const token = ++generation;
      callback('', {
        saved: [],
        reviewed: []
      });
      if (id) setTimeout(async () => {
        try {
          const row = await check(await client.from('profiles').select('saved,reviewed').eq('id', id).maybeSingle());
          if (token === generation) callback(session!.user.email || 'Signed in', row || {
            saved: [],
            reviewed: []
          });
        } catch {
          if (token === generation) await client.auth.signOut({
            scope: 'local'
          });
        }
      }, 0);
    });
    return () => {
      generation++;
      data.subscription.unsubscribe();
    };
  },
  async save(p) {
    const id = account;
    if (!id) throw Error('Sign in required');
    const operation = queue.catch(() => {}).then(async () => {
      if (account !== id) throw Error('Account changed');
      await check(await client.from('profiles').upsert({
        id,
        ...p
      }));
    });
    queue = operation;
    return operation;
  },
  async auth(provider, email) {
    const redirectTo = location.origin + location.pathname;
    if (provider === 'Sign out') return check(await client.auth.signOut());
    if (provider === 'Email link') return check(await client.auth.signInWithOtp({
      email,
      options: {
        emailRedirectTo: redirectTo
      }
    }));
    await check(await client.auth.signInWithOAuth({
      provider: provider === 'Apple' ? 'apple' : 'google',
      options: {
        redirectTo
      }
    }));
  },
  async report(phrase, note) {
    await check(await client.from('corrections').insert({
      phrase,
      note
    }));
  },
  ...(SB_GENERATE ? {
    async generate(text:string) {
      const result = await check(await client.functions.invoke('generate', {body:{text,consent:true}}));
      return result.url;
    }
  } : {}),
  ...(SB_MATCH ? {
    async suggest(query) {
      const result = await check(await client.functions.invoke('match', {
        body: {
          query
        }
      }));
      return result.titles.map(t => catalog.findIndex(e => e.title === t)).filter(i => i >= 0);
    }
  } : {})
};
