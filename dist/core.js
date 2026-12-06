const KEY = 'english-shadowing-v1';
export const tokenize = text => text.trim().split(/\s+/).filter(Boolean);
export function checkOrder(expected, selected) { const words = tokenize(expected); return words.length === selected.length && words.every((word,i)=>word === selected[i]); }
export function loadProgress(storage,validIds,key=KEY) { try { const value=JSON.parse(storage.getItem(key)); const valid=new Set(validIds); const clean=items=>Array.isArray(items)?[...new Set(items.filter(id=>typeof id==='string' && valid.has(id)))]:[]; return {done:clean(value?.done),hard:clean(value?.hard)}; } catch { return {done:[],hard:[]}; } }
export function saveProgress(storage,state,key=KEY) { try { storage.setItem(key,JSON.stringify(state)); return true; } catch { return false; } }
