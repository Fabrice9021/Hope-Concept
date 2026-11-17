import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { currentValue, type Currency, type Equipment } from '@/lib/equipment';

export type TransactionType = 'entree'|'sortie'|'epargne'|'retrait_epargne';
export type PaymentMode = 'especes'|'mobile_money'|'banque';
export type TransactionCategory = { id:string; nom:string; type:'entree'|'sortie'|'epargne' };
export type Transaction = { id:string; date:string; type:TransactionType; categorie_id:string; categorie:TransactionCategory; libelle:string; montant:number; devise:Currency; montant_usd:number; taux_utilise:number; mode_paiement:PaymentMode; reference:string|null; equipment_id:string|null; justificatif_url:string|null; notes:string|null; source_type:string|null; source_id:string|null; savings_period:string|null };
export type ExchangeRate = { date:string; usd_to_cdf:number };
export type Budget = { id:string; categorie_id:string; mois:string; montant_prevu:number };
export type SavingsRule = { id:boolean; pourcentage:number; objectif_usd:number };
export type PendingRepair = { id:string; description:string; cout:number; devise:Currency; date:string; equipment:{nom:string} };
export type FinanceData = { transactions:Transaction[]; categories:TransactionCategory[]; rates:ExchangeRate[]; budgets:Budget[]; rule:SavingsRule; pending:PendingRepair[] };
export const typeLabels:Record<TransactionType,string> = { entree:'Entrée',sortie:'Sortie',epargne:'Mise en épargne',retrait_epargne:'Retrait d’épargne' };
export const modeLabels:Record<PaymentMode,string> = { especes:'Espèces',mobile_money:'Mobile money',banque:'Banque' };
export const modeOptions = Object.entries(modeLabels) as [PaymentMode,string][];
export const financeSelect = 'h-11 w-full rounded-xl border border-input bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring';

export function useFinanceData(enabled=true) {
  return useQuery({queryKey:['hope-finance'],enabled,queryFn:async():Promise<FinanceData> => {
    const transactions:Transaction[]=[];
    for(let offset=0;;offset+=1000) { const result=await supabase.from('transactions').select('*,categorie:transaction_categories(*)').order('date',{ascending:false}).order('id').range(offset,offset+999); if(result.error) throw result.error; transactions.push(...result.data as Transaction[]); if(result.data.length<1000) break; }
    const [categories,rates,budgets,rule,pending] = await Promise.all([supabase.from('transaction_categories').select('*').order('nom'),supabase.from('exchange_rates').select('*').order('date',{ascending:false}),supabase.from('budgets').select('*'),supabase.from('savings_rules').select('*').eq('id',true).single(),supabase.from('equipment_history').select('id,description,cout,devise,date,equipment:equipment(nom)').eq('finance_pending',true).order('date')]);
    for(const result of [categories,rates,budgets,rule,pending]) if(result.error) throw result.error;
    return { transactions,categories:categories.data as TransactionCategory[],rates:rates.data as ExchangeRate[],budgets:budgets.data as Budget[],rule:rule.data as SavingsRule,pending:pending.data as unknown as PendingRepair[] };
  },staleTime:30_000});
}
export function monthTotals(transactions:Transaction[],month:string) {
  const rows=transactions.filter(t=>t.date.startsWith(month));
  const sum=(type:TransactionType)=>rows.filter(t=>t.type===type).reduce((s,t)=>s+Number(t.montant_usd),0);
  const income=sum('entree'),expenses=sum('sortie');
  return {income,expenses,profit:income-expenses,saved:sum('epargne'),withdrawn:sum('retrait_epargne')};
}
export function cashBalance(transactions:Transaction[],mode?:PaymentMode) { return transactions.filter(t=>!mode||t.mode_paiement===mode).reduce((s,t)=>s+(t.type==='entree'||t.type==='retrait_epargne'?1:-1)*Number(t.montant_usd),0); }
export function nativeSavings(transactions:Transaction[],currency:Currency) { return transactions.filter(t=>t.devise===currency).reduce((s,t)=>s+(t.type==='epargne'?Number(t.montant):t.type==='retrait_epargne'?-Number(t.montant):0),0); }
export function savingsBalance(transactions:Transaction[],rates:ExchangeRate[]) { const usd=nativeSavings(transactions,'USD'),cdf=nativeSavings(transactions,'CDF');const rate=rateAt(rates,new Date().toISOString().slice(0,10));return cdf===0?usd:rate?usd+cdf/Number(rate):NaN; }
export function rateAt(rates:ExchangeRate[],date:string) { return rates.find(r=>r.date<=date)?.usd_to_cdf; }
export function equipmentUsd(e:Equipment,rates:ExchangeRate[],current=false,at=new Date()):number|null {
  if(Number(e.prix_acquisition)===0) return 0;
  if(e.date_acquisition&&e.date_acquisition>at.toISOString().slice(0,10)) return 0;
  const value=current?currentValue(e,at):Number(e.prix_acquisition);
  const rate=e.devise==='USD'?1:e.date_acquisition?rateAt(rates,e.date_acquisition):undefined;
  return value===null||!rate?null:value/Number(rate);
}
export function financeError(error:unknown) {
  const message=typeof error==='object'&&error&&'message' in error?String(error.message):'';
  return /^(Taux USD|Solde |Cette écriture|La catégorie|Choisissez|Aucun bénéfice|Renseignez|Action réservée|Réparation payante)/.test(message)?message:'L’opération n’a pas pu être enregistrée. Vérifiez votre connexion et vos droits.';
}
export function downloadFinanceCsv(rows:unknown[][],name:string) {
  const escape=(value:unknown)=>{let text=String(value??'');if(/^[=+\-@\t\r\n]/.test(text)) text="'"+text;return '"'+text.replace(/"/g,'""')+'"';};
  const url=URL.createObjectURL(new Blob(['\ufeff'+rows.map(row=>row.map(escape).join(';')).join('\r\n')],{type:'text/csv;charset=utf-8'}));const link=document.createElement('a');link.href=url;link.download=name+'.csv';link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
