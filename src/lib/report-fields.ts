export type FieldKind = "text" | "number" | "date";
export type ReportField = { key: string; label: string; kind: FieldKind; group: string; required?: boolean; unit?: string };
export const REPORT_FIELDS: ReportField[] = [
{key:"reportDate",label:"Report date",kind:"date",group:"Report details",required:true},
{key:"serialNumber",label:"Serial number",kind:"number",group:"Report details",required:true},
{key:"memberGroupId",label:"Member / group ID",kind:"text",group:"Report details"},
{key:"target",label:"Target",kind:"number",group:"Member & loan activity"},
{key:"newMembers",label:"New members",kind:"number",group:"Member & loan activity"},
{key:"loanCollectionCount",label:"Loan collection count",kind:"number",group:"Member & loan activity"},
{key:"previousDueToday",label:"Previous due realized today",kind:"number",group:"Previous due"},
{key:"previousDueCumulative",label:"Previous due cumulative realization",kind:"number",group:"Previous due"},
{key:"actualLoanCount",label:"Actual number of loans",kind:"number",group:"Loan position"},
{key:"previousPosition",label:"Previous position (Nos.)",kind:"number",group:"Loan position"},
{key:"todayAmount",label:"Today amount (Tk.)",kind:"number",group:"Amount position",unit:"BDT"},
{key:"cumulativeAmount",label:"Cumulative amount (Tk.)",kind:"number",group:"Amount position",unit:"BDT"},
{key:"lastMonthPosition",label:"Last month position",kind:"number",group:"Position"},
{key:"todayPosition",label:"Today position",kind:"number",group:"Position"},
{key:"upDown",label:"Up / Down",kind:"text",group:"Position"},
{key:"monthlyTarget",label:"Monthly target",kind:"number",group:"Monthly performance",unit:"BDT"},
{key:"todayAchievement",label:"Today achievement",kind:"number",group:"Monthly performance"},
{key:"activeMembers",label:"Active members",kind:"number",group:"Member status"},
{key:"todayCount",label:"Today count",kind:"number",group:"Member status"},
{key:"cumulativeCount",label:"Cumulative count",kind:"number",group:"Member status"},
{key:"shadedColumn",label:"Unclear shaded column (confirm heading)",kind:"text",group:"Unverified fields"},
{key:"lastMonthPosition2",label:"Last month position (second occurrence; verify)",kind:"number",group:"Unverified fields"}
];
export const FIELD_GROUPS = [...new Set(REPORT_FIELDS.map(f => f.group))];
