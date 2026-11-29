import React from 'react';
import {
  Calculator,
  GraduationCap,
  Home,
  Landmark,
  ShieldCheck,
  TrendingUp,
} from 'lucide-react';
import type { FinanceState } from '../types/finance';
import {
  calcCompoundInterest,
  calcEducationFund,
  calcEmergencyFund,
  calcLoanAmortization,
  calcRetirementPlan,
  calcZakatAndTax,
  type HouseholdStatus,
} from '../utils/calculators';
import {
  computeAccountSummary,
  computeMonthlyCashflow,
  DEFAULT_EXCHANGE_RATES,
  formatCurrency,
  getEffectiveDaysElapsed,
} from '../utils/finance';

type CalcTab = 'emergency' | 'compound' | 'loan' | 'retirement' | 'education' | 'zakat_tax';

interface CalculatorsViewProps {
  state: FinanceState;
  activeMonth: string;
  todayStr: string;
}

const CALC_TABS: Array<{
  id: CalcTab;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'emergency', label: 'Dana Darurat', icon: ShieldCheck },
  { id: 'compound', label: 'Investasi & Bunga', icon: TrendingUp },
  { id: 'loan', label: 'KPR & Cicilan', icon: Home },
  { id: 'retirement', label: 'Dana Pensiun', icon: Landmark },
  { id: 'education', label: 'Dana Pendidikan', icon: GraduationCap },
  { id: 'zakat_tax', label: 'Zakat & PPh 21', icon: Calculator },
];

export function CalculatorsView({ state, activeMonth, todayStr }: CalculatorsViewProps) {
  const { currency, privacyMode } = state.settings;
  const rates = state.settings.exchangeRates ?? DEFAULT_EXCHANGE_RATES;
  const summary = computeAccountSummary(state.accounts, state.debts, rates);
  const daysElapsed = getEffectiveDaysElapsed(activeMonth, todayStr, state.settings.cycleStartDay);
  const cf = computeMonthlyCashflow(
    state.transactions,
    activeMonth,
    daysElapsed,
    state.settings.cycleStartDay
  );

  const [tab, setTab] = React.useState<CalcTab>('emergency');

  // 1. Emergency Fund state
  const [efExpense, setEfExpense] = React.useState(Math.max(5_000_000, cf.expense || 8_500_000));
  const [efStatus, setEfStatus] = React.useState<HouseholdStatus>('single');
  const [efDependents, setEfDependents] = React.useState(1);
  const [efCurrent, setEfCurrent] = React.useState(summary.liquidCash);
  const [efMonthlySave, setEfMonthlySave] = React.useState(Math.max(2_000_000, Math.max(0, cf.netCashflow)));

  // 2. Compound Interest state
  const [ciInitial, setCiInitial] = React.useState(summary.investments || 25_000_000);
  const [ciMonthly, setCiMonthly] = React.useState(3_000_000);
  const [ciReturn, setCiReturn] = React.useState(10);
  const [ciInflation, setCiInflation] = React.useState(4);
  const [ciYears, setCiYears] = React.useState(15);

  // 3. KPR / Loan state
  const [loanPrice, setLoanPrice] = React.useState(950_000_000);
  const [loanDpPct, setLoanDpPct] = React.useState(20);
  const [loanRatePct, setLoanRatePct] = React.useState(7.5);
  const [loanYears, setLoanYears] = React.useState(15);
  const [loanIncome, setLoanIncome] = React.useState(Math.max(15_000_000, cf.income || 21_000_000));

  // 4. Retirement state
  const [retAgeNow, setRetAgeNow] = React.useState(28);
  const [retAgeTarget, setRetAgeTarget] = React.useState(55);
  const [retExpense, setRetExpense] = React.useState(Math.max(6_000_000, cf.expense || 9_000_000));
  const [retSavings, setRetSavings] = React.useState(summary.investments);
  const [retReturn, setRetReturn] = React.useState(10);
  const [retInflation, setRetInflation] = React.useState(4);
  const [retSwr, setRetSwr] = React.useState(4);

  // 5. Education state
  const [eduCost, setEduCost] = React.useState(180_000_000);
  const [eduYears, setEduYears] = React.useState(10);
  const [eduInfl, setEduInfl] = React.useState(8);
  const [eduReturn, setEduReturn] = React.useState(9);
  const [eduExisting, setEduExisting] = React.useState(15_000_000);

  // 6. Zakat & PPh 21 state
  const [ztIncome, setZtIncome] = React.useState(Math.max(10_000_000, cf.income || 20_000_000));
  const [ztGoldPrice, setZtGoldPrice] = React.useState(1_450_000);
  const [ztWealth, setZtWealth] = React.useState(summary.netWorth);
  const [ztPtkp, setZtPtkp] = React.useState<'TK/0' | 'K/0' | 'K/1' | 'K/2' | 'K/3'>('TK/0');

  const efRes = calcEmergencyFund({
    monthlyEssentialExpense: efExpense,
    status: efStatus,
    dependentsCount: efDependents,
    currentEmergencyFund: efCurrent,
    monthlySavingContribution: efMonthlySave,
  });

  const ciRes = calcCompoundInterest({
    initialPrincipal: ciInitial,
    monthlyContribution: ciMonthly,
    annualReturnPct: ciReturn,
    annualInflationPct: ciInflation,
    years: ciYears,
  });

  const loanRes = calcLoanAmortization({
    assetPrice: loanPrice,
    downPaymentPct: loanDpPct,
    annualInterestPct: loanRatePct,
    tenureYears: loanYears,
    monthlyIncome: loanIncome,
  });

  const retRes = calcRetirementPlan({
    currentAge: retAgeNow,
    retirementAge: retAgeTarget,
    currentMonthlyExpense: retExpense,
    currentSavings: retSavings,
    annualReturnPct: retReturn,
    annualInflationPct: retInflation,
    safeWithdrawalRatePct: retSwr,
  });

  const eduRes = calcEducationFund({
    currentCost: eduCost,
    yearsUntilEntry: eduYears,
    educationInflationPct: eduInfl,
    expectedReturnPct: eduReturn,
    existingFund: eduExisting,
  });

  const ztRes = calcZakatAndTax({
    monthlyGrossIncome: ztIncome,
    goldPricePerGram: ztGoldPrice,
    netWealthAssets: ztWealth,
    ptkpStatus: ztPtkp,
  });

  const fmt = (val: number, compact = false) =>
    formatCurrency(val, currency, privacyMode, compact, rates);

  return (
    <div className="space-y-6">
      {/* iOS Segmented Calculator Navigation Bar */}
      <div
        data-tour="calculators-tabs"
        role="tablist"
        aria-label="Pilih Jenis Kalkulator Keuangan"
        className="ios-card no-scrollbar flex gap-1.5 overflow-x-auto p-1.5 sm:flex-wrap"
      >
        {CALC_TABS.map((item) => {
          const Icon = item.icon;
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setTab(item.id)}
              className={`inline-flex min-h-[40px] items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition-all whitespace-nowrap shrink-0 ${
                active
                  ? 'bg-emerald-600 text-white shadow-xs dark:bg-[#30D158] dark:text-black'
                  : 'text-slate-600 hover:bg-black/[0.04] hover:text-slate-900 dark:text-zinc-300 dark:hover:bg-white/[0.06] dark:hover:text-white'
              }`}
            >
              <Icon className="h-3.5 w-3.5 shrink-0" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      {/* 1. DANA DARURAT */}
      {tab === 'emergency' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <section className="ios-card p-6 lg:col-span-5 space-y-4">
            <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
              Parameter Dana Darurat
            </h2>
            <div>
              <label htmlFor="ef-exp" className="block text-xs font-medium text-slate-700 dark:text-zinc-300">
                Pengeluaran Pokok Bulanan (IDR)
              </label>
              <input
                id="ef-exp"
                type="number"
                min="0"
                value={efExpense}
                onChange={(e) => setEfExpense(Number(e.target.value) || 0)}
                className="ios-input mt-1.5 w-full px-3.5 py-2.5 font-mono-num text-sm text-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label htmlFor="ef-status" className="block text-xs font-medium text-slate-700 dark:text-zinc-300">
                Status Rumah Tangga
              </label>
              <select
                id="ef-status"
                value={efStatus}
                onChange={(e) => setEfStatus(e.target.value as HouseholdStatus)}
                className="ios-input mt-1.5 w-full px-3.5 py-2.5 text-sm text-slate-900 dark:text-white"
              >
                <option value="single">Lajang (Rekomendasi 3x)</option>
                <option value="married">Menikah Tanpa Tanggungan (Rekomendasi 6x)</option>
                <option value="dependents">Memiliki Tanggungan / Anak (9x–12x)</option>
              </select>
            </div>
            {efStatus === 'dependents' && (
              <div>
                <label htmlFor="ef-dep" className="block text-xs font-medium text-slate-700 dark:text-zinc-300">
                  Jumlah Tanggungan
                </label>
                <input
                  id="ef-dep"
                  type="number"
                  min="1"
                  max="6"
                  value={efDependents}
                  onChange={(e) => setEfDependents(Number(e.target.value) || 1)}
                  className="ios-input mt-1.5 w-full px-3.5 py-2.5 font-mono-num text-sm text-slate-900 dark:text-white"
                />
              </div>
            )}
            <div>
              <label htmlFor="ef-cur" className="block text-xs font-medium text-slate-700 dark:text-zinc-300">
                Dana Darurat Terkumpul Saat Ini (IDR)
              </label>
              <input
                id="ef-cur"
                type="number"
                min="0"
                value={efCurrent}
                onChange={(e) => setEfCurrent(Number(e.target.value) || 0)}
                className="ios-input mt-1.5 w-full px-3.5 py-2.5 font-mono-num text-sm text-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label htmlFor="ef-save" className="block text-xs font-medium text-slate-700 dark:text-zinc-300">
                Alokasi Tabungan per Bulan (IDR)
              </label>
              <input
                id="ef-save"
                type="number"
                min="0"
                value={efMonthlySave}
                onChange={(e) => setEfMonthlySave(Number(e.target.value) || 0)}
                className="ios-input mt-1.5 w-full px-3.5 py-2.5 font-mono-num text-sm text-slate-900 dark:text-white"
              />
            </div>
          </section>

          <section className="ios-card p-6 lg:col-span-7 space-y-6">
            <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
              Hasil Perhitungan Dana Darurat Ideal
            </h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <span className="text-xs text-slate-500 dark:text-zinc-400">
                  Target Ideal ({efRes.recommendedMonths} Bulan)
                </span>
                <p className="mt-1 font-mono-num text-xl font-bold text-slate-900 dark:text-white">
                  {fmt(efRes.targetFund)}
                </p>
              </div>
              <div>
                <span className="text-xs text-slate-500 dark:text-zinc-400">Kekurangan (Gap)</span>
                <p
                  className={`mt-1 font-mono-num text-xl font-bold ${
                    efRes.gap === 0
                      ? 'text-emerald-600 dark:text-[#30D158]'
                      : 'text-amber-600 dark:text-[#FF9F0A]'
                  }`}
                >
                  {fmt(efRes.gap)}
                </p>
              </div>
              <div>
                <span className="text-xs text-slate-500 dark:text-zinc-400">Estimasi Tercapai</span>
                <p className="mt-1 font-mono-num text-xl font-bold text-slate-900 dark:text-white">
                  {efRes.gap === 0
                    ? 'Sudah Terpenuhi'
                    : Number.isFinite(efRes.monthsToGoal)
                    ? `${efRes.monthsToGoal} Bulan`
                    : '—'}
                </p>
              </div>
            </div>

            <div className="space-y-2.5 border-t border-black/[0.06] pt-5 dark:border-white/[0.08]">
              <div className="flex justify-between text-xs font-medium text-slate-700 dark:text-zinc-300">
                <span>Kesiapan Dana Darurat</span>
                <span className="font-mono-num font-semibold">{efRes.progressPct}%</span>
              </div>
              <div className="h-3 w-full overflow-hidden rounded-full bg-black/[0.06] dark:bg-white/[0.08]">
                <div
                  className="h-full rounded-full bg-emerald-600 dark:bg-[#30D158] transition-all duration-300"
                  style={{ width: `${efRes.progressPct}%` }}
                />
              </div>
              <p className="text-xs text-slate-500 dark:text-zinc-400">
                Simpan dana darurat pada instrumen likuid berisiko rendah seperti Rekening Tabungan Terpisah atau Reksadana Pasar Uang (T+1).
              </p>
            </div>
          </section>
        </div>
      )}

      {/* 2. COMPOUND INTEREST / INVESTASI */}
      {tab === 'compound' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <section className="ios-card p-6 lg:col-span-4 space-y-4">
            <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
              Simulasi Bunga Majemuk
            </h2>
            <div>
              <label htmlFor="ci-init" className="block text-xs font-medium text-slate-700 dark:text-zinc-300">
                Modal Awal (IDR)
              </label>
              <input
                id="ci-init"
                type="number"
                min="0"
                value={ciInitial}
                onChange={(e) => setCiInitial(Number(e.target.value) || 0)}
                className="ios-input mt-1.5 w-full px-3.5 py-2.5 font-mono-num text-sm text-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label htmlFor="ci-mon" className="block text-xs font-medium text-slate-700 dark:text-zinc-300">
                Investasi Rutin per Bulan (IDR)
              </label>
              <input
                id="ci-mon"
                type="number"
                min="0"
                value={ciMonthly}
                onChange={(e) => setCiMonthly(Number(e.target.value) || 0)}
                className="ios-input mt-1.5 w-full px-3.5 py-2.5 font-mono-num text-sm text-slate-900 dark:text-white"
              />
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label htmlFor="ci-ret" className="block text-xs font-medium text-slate-700 dark:text-zinc-300">
                  Return/Thn %
                </label>
                <input
                  id="ci-ret"
                  type="number"
                  step="0.5"
                  value={ciReturn}
                  onChange={(e) => setCiReturn(Number(e.target.value) || 0)}
                  className="ios-input mt-1.5 w-full px-2.5 py-2.5 font-mono-num text-sm text-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label htmlFor="ci-inf" className="block text-xs font-medium text-slate-700 dark:text-zinc-300">
                  Inflasi %
                </label>
                <input
                  id="ci-inf"
                  type="number"
                  step="0.5"
                  value={ciInflation}
                  onChange={(e) => setCiInflation(Number(e.target.value) || 0)}
                  className="ios-input mt-1.5 w-full px-2.5 py-2.5 font-mono-num text-sm text-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label htmlFor="ci-yrs" className="block text-xs font-medium text-slate-700 dark:text-zinc-300">
                  Durasi (Thn)
                </label>
                <input
                  id="ci-yrs"
                  type="number"
                  min="1"
                  max="45"
                  value={ciYears}
                  onChange={(e) => setCiYears(Number(e.target.value) || 1)}
                  className="ios-input mt-1.5 w-full px-2.5 py-2.5 font-mono-num text-sm text-slate-900 dark:text-white"
                />
              </div>
            </div>
          </section>

          <section className="ios-card p-6 lg:col-span-8 space-y-6">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <span className="text-xs text-slate-500 dark:text-zinc-400">
                  Nilai Akhir Tahun ke-{ciYears}
                </span>
                <p className="mt-1 font-mono-num text-xl font-bold text-emerald-600 dark:text-[#30D158]">
                  {fmt(ciRes.finalNominal)}
                </p>
                <p className="text-xs text-slate-500 dark:text-zinc-400">
                  Daya beli riil: {fmt(ciRes.finalReal, true)}
                </p>
              </div>
              <div>
                <span className="text-xs text-slate-500 dark:text-zinc-400">Total Modal Disetor</span>
                <p className="mt-1 font-mono-num text-xl font-bold text-slate-900 dark:text-white">
                  {fmt(ciRes.totalPrincipal)}
                </p>
              </div>
              <div>
                <span className="text-xs text-slate-500 dark:text-zinc-400">Keuntungan Majemuk</span>
                <p className="mt-1 font-mono-num text-xl font-bold text-[#007AFF] dark:text-[#0A84FF]">
                  +{fmt(ciRes.totalInterest)}
                </p>
              </div>
            </div>

            {/* Stacked Growth Bar */}
            <div className="border-t border-black/[0.06] pt-5 dark:border-white/[0.08]">
              <div className="mb-3 flex items-center gap-4 text-xs text-slate-600 dark:text-zinc-400">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-slate-400 dark:bg-zinc-600" />
                  Modal Pokok
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-600 dark:bg-[#30D158]" />
                  Imbal Hasil Majemuk
                </span>
              </div>
              <div className="flex h-44 items-end gap-1.5 pt-2">
                {ciRes.schedule.map((pt) => {
                  const maxTotal = Math.max(1, ciRes.finalNominal);
                  const totalPct = (pt.totalNominal / maxTotal) * 100;
                  const prinPct = (pt.principal / Math.max(1, pt.totalNominal)) * 100;
                  return (
                    <div key={pt.year} className="group flex flex-1 flex-col items-center gap-1 h-full justify-end">
                      <div
                        className="flex w-full flex-col justify-end overflow-hidden rounded-t-md"
                        style={{ height: `${Math.max(4, totalPct)}%` }}
                        title={`Thn ${pt.year}: ${fmt(pt.totalNominal)}`}
                      >
                        <div className="w-full bg-emerald-600 dark:bg-[#30D158]" style={{ height: `${100 - prinPct}%` }} />
                        <div className="w-full bg-slate-400 dark:bg-zinc-600" style={{ height: `${prinPct}%` }} />
                      </div>
                      <span className="font-mono-num text-[10px] text-slate-500 dark:text-zinc-400">
                        {pt.year}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>
        </div>
      )}

      {/* 3. KPR & CICILAN */}
      {tab === 'loan' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <section className="ios-card p-6 lg:col-span-4 space-y-4">
            <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
              Simulasi KPR & Cicilan
            </h2>
            <div>
              <label htmlFor="loan-price" className="block text-xs font-medium text-slate-700 dark:text-zinc-300">
                Harga Properti / Aset (IDR)
              </label>
              <input
                id="loan-price"
                type="number"
                min="0"
                value={loanPrice}
                onChange={(e) => setLoanPrice(Number(e.target.value) || 0)}
                className="ios-input mt-1.5 w-full px-3.5 py-2.5 font-mono-num text-sm text-slate-900 dark:text-white"
              />
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label htmlFor="loan-dp" className="block text-xs font-medium text-slate-700 dark:text-zinc-300">
                  DP (%)
                </label>
                <input
                  id="loan-dp"
                  type="number"
                  min="0"
                  max="90"
                  value={loanDpPct}
                  onChange={(e) => setLoanDpPct(Number(e.target.value) || 0)}
                  className="ios-input mt-1.5 w-full px-2.5 py-2.5 font-mono-num text-sm text-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label htmlFor="loan-rate" className="block text-xs font-medium text-slate-700 dark:text-zinc-300">
                  Bunga %/Thn
                </label>
                <input
                  id="loan-rate"
                  type="number"
                  step="0.25"
                  value={loanRatePct}
                  onChange={(e) => setLoanRatePct(Number(e.target.value) || 0)}
                  className="ios-input mt-1.5 w-full px-2.5 py-2.5 font-mono-num text-sm text-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label htmlFor="loan-yrs" className="block text-xs font-medium text-slate-700 dark:text-zinc-300">
                  Tenor (Thn)
                </label>
                <input
                  id="loan-yrs"
                  type="number"
                  min="1"
                  max="35"
                  value={loanYears}
                  onChange={(e) => setLoanYears(Number(e.target.value) || 1)}
                  className="ios-input mt-1.5 w-full px-2.5 py-2.5 font-mono-num text-sm text-slate-900 dark:text-white"
                />
              </div>
            </div>
            <div>
              <label htmlFor="loan-inc" className="block text-xs font-medium text-slate-700 dark:text-zinc-300">
                Penghasilan Bulanan (untuk Cek DSR)
              </label>
              <input
                id="loan-inc"
                type="number"
                min="0"
                value={loanIncome}
                onChange={(e) => setLoanIncome(Number(e.target.value) || 0)}
                className="ios-input mt-1.5 w-full px-3.5 py-2.5 font-mono-num text-sm text-slate-900 dark:text-white"
              />
            </div>
          </section>

          <section className="ios-card p-6 lg:col-span-8 space-y-5">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <span className="text-xs text-slate-500 dark:text-zinc-400">Cicilan per Bulan</span>
                <p className="mt-1 font-mono-num text-xl font-bold text-slate-900 dark:text-white">
                  {fmt(loanRes.monthlyPayment)}
                </p>
                <p
                  className={`text-xs font-semibold ${
                    loanRes.dsrStatus === 'safe'
                      ? 'text-emerald-600 dark:text-[#30D158]'
                      : loanRes.dsrStatus === 'caution'
                      ? 'text-amber-600 dark:text-[#FF9F0A]'
                      : 'text-[#FF3B30] dark:text-[#FF453A]'
                  }`}
                >
                  DSR {loanRes.dsrPct}% ({loanRes.dsrStatus === 'safe' ? 'Aman <= 30%' : loanRes.dsrStatus === 'caution' ? 'Waspada 30-40%' : 'Berat > 40%'})
                </p>
              </div>
              <div>
                <span className="text-xs text-slate-500 dark:text-zinc-400">Pokok Pinjaman</span>
                <p className="mt-1 font-mono-num text-xl font-bold text-slate-900 dark:text-white">
                  {fmt(loanRes.loanPrincipal)}
                </p>
              </div>
              <div>
                <span className="text-xs text-slate-500 dark:text-zinc-400">Total Bunga Selama Tenor</span>
                <p className="mt-1 font-mono-num text-xl font-bold text-amber-600 dark:text-[#FF9F0A]">
                  {fmt(loanRes.totalInterest)}
                </p>
              </div>
            </div>

            <div className="max-h-64 overflow-y-auto border-t border-black/[0.06] pt-4 dark:border-white/[0.08]">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-black/[0.06] text-slate-500 dark:border-white/[0.08] dark:text-zinc-400">
                    <th className="py-2">Tahun</th>
                    <th className="py-2 text-right">Pokok Terbayar</th>
                    <th className="py-2 text-right">Bunga Terbayar</th>
                    <th className="py-2 text-right">Sisa Pinjaman</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-black/[0.06] dark:divide-white/[0.08]">
                  {loanRes.schedule.map((row) => (
                    <tr key={row.year} className="hover:bg-black/[0.015] dark:hover:bg-white/[0.02]">
                      <td className="py-2 font-mono-num font-medium text-slate-900 dark:text-white">Thn {row.year}</td>
                      <td className="py-2 text-right font-mono-num text-slate-700 dark:text-zinc-300">{fmt(row.principalPaid)}</td>
                      <td className="py-2 text-right font-mono-num text-slate-500 dark:text-zinc-400">{fmt(row.interestPaid)}</td>
                      <td className="py-2 text-right font-mono-num font-semibold text-slate-900 dark:text-white">{fmt(row.remainingBalance)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}

      {/* 4. DANA PENSIUN */}
      {tab === 'retirement' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <section className="ios-card p-6 lg:col-span-5 space-y-4">
            <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
              Perencanaan Dana Pensiun (FIRE)
            </h2>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="ret-age-now" className="block text-xs font-medium text-slate-700 dark:text-zinc-300">
                  Usia Sekarang
                </label>
                <input
                  id="ret-age-now"
                  type="number"
                  min="18"
                  max="70"
                  value={retAgeNow}
                  onChange={(e) => setRetAgeNow(Number(e.target.value) || 25)}
                  className="ios-input mt-1.5 w-full px-3 py-2.5 font-mono-num text-sm text-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label htmlFor="ret-age-target" className="block text-xs font-medium text-slate-700 dark:text-zinc-300">
                  Target Usia Pensiun
                </label>
                <input
                  id="ret-age-target"
                  type="number"
                  min="25"
                  max="80"
                  value={retAgeTarget}
                  onChange={(e) => setRetAgeTarget(Number(e.target.value) || 55)}
                  className="ios-input mt-1.5 w-full px-3 py-2.5 font-mono-num text-sm text-slate-900 dark:text-white"
                />
              </div>
            </div>
            <div>
              <label htmlFor="ret-exp" className="block text-xs font-medium text-slate-700 dark:text-zinc-300">
                Biaya Hidup Pensiun (Nilai Uang Saat Ini/Bln)
              </label>
              <input
                id="ret-exp"
                type="number"
                min="0"
                value={retExpense}
                onChange={(e) => setRetExpense(Number(e.target.value) || 0)}
                className="ios-input mt-1.5 w-full px-3.5 py-2.5 font-mono-num text-sm text-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label htmlFor="ret-sav" className="block text-xs font-medium text-slate-700 dark:text-zinc-300">
                Dana Pensiun / Investasi Saat Ini (IDR)
              </label>
              <input
                id="ret-sav"
                type="number"
                min="0"
                value={retSavings}
                onChange={(e) => setRetSavings(Number(e.target.value) || 0)}
                className="ios-input mt-1.5 w-full px-3.5 py-2.5 font-mono-num text-sm text-slate-900 dark:text-white"
              />
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label htmlFor="ret-r" className="block text-xs font-medium text-slate-700 dark:text-zinc-300">
                  Return %
                </label>
                <input
                  id="ret-r"
                  type="number"
                  step="0.5"
                  value={retReturn}
                  onChange={(e) => setRetReturn(Number(e.target.value) || 0)}
                  className="ios-input mt-1.5 w-full px-2.5 py-2.5 font-mono-num text-sm text-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label htmlFor="ret-i" className="block text-xs font-medium text-slate-700 dark:text-zinc-300">
                  Inflasi %
                </label>
                <input
                  id="ret-i"
                  type="number"
                  step="0.5"
                  value={retInflation}
                  onChange={(e) => setRetInflation(Number(e.target.value) || 0)}
                  className="ios-input mt-1.5 w-full px-2.5 py-2.5 font-mono-num text-sm text-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label htmlFor="ret-swr" className="block text-xs font-medium text-slate-700 dark:text-zinc-300">
                  SWR %
                </label>
                <input
                  id="ret-swr"
                  type="number"
                  step="0.5"
                  min="2"
                  max="8"
                  value={retSwr}
                  onChange={(e) => setRetSwr(Number(e.target.value) || 4)}
                  className="ios-input mt-1.5 w-full px-2.5 py-2.5 font-mono-num text-sm text-slate-900 dark:text-white"
                />
              </div>
            </div>
          </section>

          <section className="ios-card p-6 lg:col-span-7 space-y-5">
            <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
              Proyeksi Kebutuhan Pensiun ({retRes.yearsToRetire} Tahun Lagi)
            </h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="border-b border-black/[0.06] pb-4 dark:border-white/[0.08]">
                <span className="text-xs text-slate-500 dark:text-zinc-400">
                  Total Dana Pensiun Dibutuhkan (SWR {retSwr}%)
                </span>
                <p className="mt-1 font-mono-num text-2xl font-bold text-slate-900 dark:text-white">
                  {fmt(retRes.targetCorpus)}
                </p>
              </div>
              <div className="border-b border-black/[0.06] pb-4 dark:border-white/[0.08]">
                <span className="text-xs text-slate-500 dark:text-zinc-400">
                  Investasi Bulanan yang Diperlukan
                </span>
                <p className="mt-1 font-mono-num text-2xl font-bold text-emerald-600 dark:text-[#30D158]">
                  {fmt(retRes.requiredMonthlyInvestment)}/bln
                </p>
              </div>
              <div>
                <span className="text-xs text-slate-500 dark:text-zinc-400">
                  Biaya Hidup Bulanan Saat Usia {retAgeTarget} Thn (Terinflasi)
                </span>
                <p className="mt-1 font-mono-num text-lg font-semibold text-slate-900 dark:text-white">
                  {fmt(retRes.futureMonthlyExpense)}/bln
                </p>
              </div>
              <div>
                <span className="text-xs text-slate-500 dark:text-zinc-400">
                  Proyeksi Nilai Dana Saat Ini di Usia Pensiun
                </span>
                <p className="mt-1 font-mono-num text-lg font-semibold text-[#007AFF] dark:text-[#0A84FF]">
                  {fmt(retRes.projectedExistingSavings)}
                </p>
              </div>
            </div>
          </section>
        </div>
      )}

      {/* 5. DANA PENDIDIKAN */}
      {tab === 'education' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <section className="ios-card p-6 lg:col-span-5 space-y-4">
            <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
              Kalkulator Dana Pendidikan
            </h2>
            <div>
              <label htmlFor="edu-cost" className="block text-xs font-medium text-slate-700 dark:text-zinc-300">
                Biaya Pendidikan Saat Ini (IDR)
              </label>
              <input
                id="edu-cost"
                type="number"
                min="0"
                value={eduCost}
                onChange={(e) => setEduCost(Number(e.target.value) || 0)}
                className="ios-input mt-1.5 w-full px-3.5 py-2.5 font-mono-num text-sm text-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label htmlFor="edu-ex" className="block text-xs font-medium text-slate-700 dark:text-zinc-300">
                Dana Tersedia Saat Ini (IDR)
              </label>
              <input
                id="edu-ex"
                type="number"
                min="0"
                value={eduExisting}
                onChange={(e) => setEduExisting(Number(e.target.value) || 0)}
                className="ios-input mt-1.5 w-full px-3.5 py-2.5 font-mono-num text-sm text-slate-900 dark:text-white"
              />
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label htmlFor="edu-yrs" className="block text-xs font-medium text-slate-700 dark:text-zinc-300">
                  Sisa Tahun
                </label>
                <input
                  id="edu-yrs"
                  type="number"
                  min="1"
                  max="25"
                  value={eduYears}
                  onChange={(e) => setEduYears(Number(e.target.value) || 1)}
                  className="ios-input mt-1.5 w-full px-2.5 py-2.5 font-mono-num text-sm text-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label htmlFor="edu-inf" className="block text-xs font-medium text-slate-700 dark:text-zinc-300">
                  Inflasi %
                </label>
                <input
                  id="edu-inf"
                  type="number"
                  step="0.5"
                  value={eduInfl}
                  onChange={(e) => setEduInfl(Number(e.target.value) || 0)}
                  className="ios-input mt-1.5 w-full px-2.5 py-2.5 font-mono-num text-sm text-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label htmlFor="edu-ret" className="block text-xs font-medium text-slate-700 dark:text-zinc-300">
                  Return %
                </label>
                <input
                  id="edu-ret"
                  type="number"
                  step="0.5"
                  value={eduReturn}
                  onChange={(e) => setEduReturn(Number(e.target.value) || 0)}
                  className="ios-input mt-1.5 w-full px-2.5 py-2.5 font-mono-num text-sm text-slate-900 dark:text-white"
                />
              </div>
            </div>
          </section>

          <section className="ios-card p-6 lg:col-span-7 space-y-5">
            <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
              Estimasi Dana Pendidikan ({eduYears} Tahun Mendatang)
            </h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="border-b border-black/[0.06] pb-4 dark:border-white/[0.08]">
                <span className="text-xs text-slate-500 dark:text-zinc-400">
                  Proyeksi Biaya di Tahun ke-{eduYears}
                </span>
                <p className="mt-1 font-mono-num text-2xl font-bold text-slate-900 dark:text-white">
                  {fmt(eduRes.futureCost)}
                </p>
              </div>
              <div className="border-b border-black/[0.06] pb-4 dark:border-white/[0.08]">
                <span className="text-xs text-slate-500 dark:text-zinc-400">
                  Setoran Bulanan yang Dibutuhkan
                </span>
                <p className="mt-1 font-mono-num text-2xl font-bold text-emerald-600 dark:text-[#30D158]">
                  {fmt(eduRes.requiredMonthlySaving)}/bln
                </p>
              </div>
              <div>
                <span className="text-xs text-slate-500 dark:text-zinc-400">
                  Proyeksi Dana Awal Berkembang
                </span>
                <p className="mt-1 font-mono-num text-lg font-semibold text-[#007AFF] dark:text-[#0A84FF]">
                  {fmt(eduRes.projectedExisting)}
                </p>
              </div>
              <div>
                <span className="text-xs text-slate-500 dark:text-zinc-400">Kekurangan Dana (Shortfall)</span>
                <p className="mt-1 font-mono-num text-lg font-semibold text-slate-900 dark:text-white">
                  {fmt(eduRes.shortfall)}
                </p>
              </div>
            </div>
          </section>
        </div>
      )}

      {/* 6. ZAKAT & PPH 21 */}
      {tab === 'zakat_tax' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <section className="ios-card p-6 lg:col-span-5 space-y-4">
            <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
              Parameter Zakat & Pajak (PPh 21)
            </h2>
            <div>
              <label htmlFor="zt-inc" className="block text-xs font-medium text-slate-700 dark:text-zinc-300">
                Penghasilan Bruto per Bulan (IDR)
              </label>
              <input
                id="zt-inc"
                type="number"
                min="0"
                value={ztIncome}
                onChange={(e) => setZtIncome(Number(e.target.value) || 0)}
                className="ios-input mt-1.5 w-full px-3.5 py-2.5 font-mono-num text-sm text-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label htmlFor="zt-wealth" className="block text-xs font-medium text-slate-700 dark:text-zinc-300">
                Total Harta Bersih Tersimpan (1 Tahun / Haul)
              </label>
              <input
                id="zt-wealth"
                type="number"
                min="0"
                value={ztWealth}
                onChange={(e) => setZtWealth(Number(e.target.value) || 0)}
                className="ios-input mt-1.5 w-full px-3.5 py-2.5 font-mono-num text-sm text-slate-900 dark:text-white"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="zt-gold" className="block text-xs font-medium text-slate-700 dark:text-zinc-300">
                  Harga Emas/gram (IDR)
                </label>
                <input
                  id="zt-gold"
                  type="number"
                  min="0"
                  value={ztGoldPrice}
                  onChange={(e) => setZtGoldPrice(Number(e.target.value) || 0)}
                  className="ios-input mt-1.5 w-full px-3 py-2.5 font-mono-num text-sm text-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label htmlFor="zt-ptkp" className="block text-xs font-medium text-slate-700 dark:text-zinc-300">
                  Status PTKP
                </label>
                <select
                  id="zt-ptkp"
                  value={ztPtkp}
                  onChange={(e) => setZtPtkp(e.target.value as typeof ztPtkp)}
                  className="ios-input mt-1.5 w-full px-3 py-2.5 text-sm text-slate-900 dark:text-white"
                >
                  <option value="TK/0">TK/0 (Lajang)</option>
                  <option value="K/0">K/0 (Menikah)</option>
                  <option value="K/1">K/1 (1 Tanggungan)</option>
                  <option value="K/2">K/2 (2 Tanggungan)</option>
                  <option value="K/3">K/3 (3 Tanggungan)</option>
                </select>
              </div>
            </div>
          </section>

          <section className="ios-card p-6 lg:col-span-7 space-y-5">
            <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
              Hasil Perhitungan Zakat (2.5%) & Estimasi PPh 21
            </h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="border-b border-black/[0.06] pb-4 dark:border-white/[0.08]">
                <span className="text-xs text-slate-500 dark:text-zinc-400">
                  Zakat Penghasilan (2.5% / Bln)
                </span>
                <p className="mt-1 font-mono-num text-2xl font-bold text-emerald-600 dark:text-[#30D158]">
                  {fmt(ztRes.zakatIncomeMonthly)}
                </p>
                <p className="text-xs text-slate-500 dark:text-zinc-400">
                  {ztRes.isZakatIncomeObligatory
                    ? `Wajib Zakat (Melebihi nisab ${fmt(ztRes.nisabMonthly, true)}/bln)`
                    : `Belum wajib nisab (${fmt(ztRes.nisabMonthly, true)}/bln)`}
                </p>
              </div>

              <div className="border-b border-black/[0.06] pb-4 dark:border-white/[0.08]">
                <span className="text-xs text-slate-500 dark:text-zinc-400">
                  Zakat Maal Harta (2.5% / Thn)
                </span>
                <p className="mt-1 font-mono-num text-2xl font-bold text-emerald-600 dark:text-[#30D158]">
                  {fmt(ztRes.zakatMaalYearly)}
                </p>
                <p className="text-xs text-slate-500 dark:text-zinc-400">
                  Nisab 85g emas: {fmt(ztRes.nisabYearly, true)}/tahun
                </p>
              </div>

              <div>
                <span className="text-xs text-slate-500 dark:text-zinc-400">
                  Estimasi PPh 21 Bulanan (UU HPP)
                </span>
                <p className="mt-1 font-mono-num text-xl font-bold text-slate-900 dark:text-white">
                  {fmt(ztRes.estimatedMonthlyPph21)}/bln
                </p>
                <p className="text-xs text-slate-500 dark:text-zinc-400">
                  Tarif efektif {ztRes.effectiveTaxRatePct}% dari penghasilan bruto
                </p>
              </div>

              <div>
                <span className="text-xs text-slate-500 dark:text-zinc-400">
                  Estimasi PPh 21 Tahunan (PKP {fmt(ztRes.pkpAnnual, true)})
                </span>
                <p className="mt-1 font-mono-num text-xl font-bold text-slate-900 dark:text-white">
                  {fmt(ztRes.estimatedAnnualPph21)}/thn
                </p>
                <p className="text-xs text-slate-500 dark:text-zinc-400">
                  PTKP {ztPtkp}: {fmt(ztRes.ptkpAnnual, true)}
                </p>
              </div>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
