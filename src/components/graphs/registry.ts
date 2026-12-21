import type { ComponentType } from "preact";
import TwoPartTariff from "./TwoPartTariff";
import MonopolyCsDwl from "./MonopolyCsDwl";
import LinearMarketTax from "./LinearMarketTax";
import StatsNormalArea from "./StatsNormalArea";
import StatsCltAverage from "./StatsCltAverage";
import StatsDiscreteDist from "./StatsDiscreteDist";
import PriceDiscrimination3rd from "./PriceDiscrimination3rd";
import OligopolyStructures from "./OligopolyStructures";
import CournotReaction from "./CournotReaction";
import PerfectCompetitionFirm from "./PerfectCompetitionFirm";
import BertrandDiffReaction from "./BertrandDiffReaction";
import GoodsMarketEquilibrium from "./GoodsMarketEquilibrium";
import LeakageTimeline from "./LeakageTimeline";
import SplitShuffler from "./SplitShuffler";
import IncomeMixup from "./IncomeMixup";
import ZeroFill from "./ZeroFill";
import BaselineMachine from "./BaselineMachine";
import ThresholdMoney from "./ThresholdMoney";
import OverfitCurves from "./OverfitCurves";
import AxisTruncation from "./AxisTruncation";
// ML concept explainers
import GradientDescent from "./GradientDescent";
import BiasVariance from "./BiasVariance";
import KnnClassifier from "./KnnClassifier";
import RocCurve from "./RocCurve";
import KMeans from "./KMeans";
import PcaProjection from "./PcaProjection";
import CrossValidation from "./CrossValidation";
import AnscombeQuartet from "./AnscombeQuartet";
// macro sketch explainers
import LaborMarket from "./LaborMarket";
import MacroShocks from "./MacroShocks";
import ConsumptionChoice from "./ConsumptionChoice";
import ProductionCapital from "./ProductionCapital";
import SolowModel from "./SolowModel";
import LoanableFunds from "./LoanableFunds";
// econometrics sketch explainers
import DiffInDiff from "./DiffInDiff";
import ParallelTrends from "./ParallelTrends";
import LpmProblems from "./LpmProblems";
import BinaryCurves from "./BinaryCurves";
import WeakInstrument from "./WeakInstrument";
import SampleSelection from "./SampleSelection";
import SupplyShiftIdentification from "./SupplyShiftIdentification";
import SerialCorrelation from "./SerialCorrelation";
import TimeTrends from "./TimeTrends";
import EventStudy from "./EventStudy";
import FixedEffects from "./FixedEffects";
import RegressionDiscontinuity from "./RegressionDiscontinuity";
import CausalDiagram from "./CausalDiagram";
// micro sketch explainers
import ReactionFunctions from "./ReactionFunctions";
import ProfitBars from "./ProfitBars";
import UniformPricing from "./UniformPricing";
import StructureComparison from "./StructureComparison";
import PayoffMatrix from "./PayoffMatrix";
import MixedStrategyBR from "./MixedStrategyBR";
import Bundling from "./Bundling";
import LemonsThreshold from "./LemonsThreshold";
import RiskAversion from "./RiskAversion";
import Signaling from "./Signaling";
import ElasticityMR from "./ElasticityMR";
import DoubleMarginalisation from "./DoubleMarginalisation";
import ComplementaryFirms from "./ComplementaryFirms";
import MergerSurplus from "./MergerSurplus";
import CommonsUtility from "./CommonsUtility";
import CompetitiveMarket from "./CompetitiveMarket";
import SecondDegreePD from "./SecondDegreePD";
import GovernmentChannel from "./GovernmentChannel";
import CoffeeMonopoly from "./CoffeeMonopoly";
import SeparateTariffs from "./SeparateTariffs";
import TariffPriceVsA from "./TariffPriceVsA";

// maths B explainers
// micro II (welfare and general equilibrium) explainers
import MicroIIPriceControl from "./MicroIIPriceControl";
import MicroIIEdgeworth from "./MicroIIEdgeworth";
import MicroIIPpf from "./MicroIIPpf";
import MicroIIPublicGood from "./MicroIIPublicGood";
// intro econometrics explainers
import EconTTest from "./EconTTest";
import EconX2Models from "./EconX2Models";
import EconHeteroskedasticity from "./EconHeteroskedasticity";
// macro II explainers
import MacroIIIsLm from "./MacroIIIsLm";
import MacroIIMundellFleming from "./MacroIIMundellFleming";
import MacroIIAdAs from "./MacroIIAdAs";
// databases & SQL explainers
import SqlJoins from "./SqlJoins";
import SqlGroupBy from "./SqlGroupBy";
// legal & tax explainers
import LegalCapTable from "./LegalCapTable";
import AccountingSafeCapTable from "./AccountingSafeCapTable";
import LegalEsopTimeline from "./LegalEsopTimeline";
// data science explainers
import DsPrecisionRecall from "./DsPrecisionRecall";
// Excel for Data Analysis
import ExcelLookup from "./ExcelLookup";
// Digital Marketing
import DmAttribution from "./DmAttribution";
import MathsBGlobalExtrema from "./MathsBGlobalExtrema";
import MathsBFenceOptimum from "./MathsBFenceOptimum";
import MathsBLogInverse from "./MathsBLogInverse";
import MathsBImplicitCircle from "./MathsBImplicitCircle";
import MathsBContourMap from "./MathsBContourMap";
import MathsBPartialSlice from "./MathsBPartialSlice";
import MathsBDifferential from "./MathsBDifferential";
import MathsBCriticalTypes from "./MathsBCriticalTypes";
import MathsBLagrange from "./MathsBLagrange";
import MathsBLinearSystems from "./MathsBLinearSystems";
import MathsBRowReduction from "./MathsBRowReduction";
import MathsBParameterSystem from "./MathsBParameterSystem";

// Maps a ```graph fenced block's `type:` to its component. Add new graphs here.
// maths A (calculus) explainers
import CalcFunctionFamily from "./CalcFunctionFamily";
import CalcTransformations from "./CalcTransformations";
import CalcLimitApproach from "./CalcLimitApproach";
import CalcContinuityJoin from "./CalcContinuityJoin";
import CalcAsymptotes from "./CalcAsymptotes";
import CalcEulerLimit from "./CalcEulerLimit";
import CalcTangentSlope from "./CalcTangentSlope";
import CalcDerivativeGraph from "./CalcDerivativeGraph";
import CalcDifferentiability from "./CalcDifferentiability";
import CalcMarginalCost from "./CalcMarginalCost";
import CalcExtrema from "./CalcExtrema";
import CalcConcavity from "./CalcConcavity";
import CalcOptimisation from "./CalcOptimisation";
import CalcRiemann from "./CalcRiemann";
import CalcAccumulation from "./CalcAccumulation";
import CalcInvestigation from "./CalcInvestigation";
// micro I (consumer theory) explainers
import ConsumerChoice from "./ConsumerChoice";
import StatsPowerTest from "./StatsPowerTest";
import MacroKCheck from "./MacroKCheck";
import FinanceNpvProfile from "./FinanceNpvProfile";
import MathsBFunctionStudy from "./MathsBFunctionStudy";

export const GRAPHS: Record<string, ComponentType<any>> = {
  "two-part-tariff": TwoPartTariff,
  "monopoly-cs-dwl": MonopolyCsDwl,
  "linear-market-tax": LinearMarketTax,
  "stats-normal-area": StatsNormalArea,
  "stats-clt-average": StatsCltAverage,
  "stats-discrete-dist": StatsDiscreteDist,
  "price-discrimination-3rd": PriceDiscrimination3rd,
  "oligopoly-structures": OligopolyStructures,
  "cournot-reaction": CournotReaction,
  "perfect-competition-firm": PerfectCompetitionFirm,
  "bertrand-diff-reaction": BertrandDiffReaction,
  "goods-market": GoodsMarketEquilibrium,
  // ML loan-pipeline walkthrough interactives
  "leakage-timeline": LeakageTimeline,
  "split-shuffler": SplitShuffler,
  "income-mixup": IncomeMixup,
  "zero-fill": ZeroFill,
  "baseline-machine": BaselineMachine,
  "threshold-money": ThresholdMoney,
  "overfit-curves": OverfitCurves,
  "axis-truncation": AxisTruncation,
  // ML concept explainers
  "gradient-descent": GradientDescent,
  "bias-variance": BiasVariance,
  "knn-classifier": KnnClassifier,
  "roc-curve": RocCurve,
  "k-means": KMeans,
  "pca-projection": PcaProjection,
  "cross-validation": CrossValidation,
  "anscombe-quartet": AnscombeQuartet,
  // macro sketch explainers
  "labor-market": LaborMarket,
  "macro-shocks": MacroShocks,
  "consumption-choice": ConsumptionChoice,
  "production-capital": ProductionCapital,
  "solow-model": SolowModel,
  "loanable-funds": LoanableFunds,
  // econometrics sketch explainers
  "diff-in-diff": DiffInDiff,
  "parallel-trends": ParallelTrends,
  "lpm-problems": LpmProblems,
  "binary-curves": BinaryCurves,
  "weak-instrument": WeakInstrument,
  "sample-selection": SampleSelection,
  "supply-shift-identification": SupplyShiftIdentification,
  "serial-correlation": SerialCorrelation,
  "time-trends": TimeTrends,
  "event-study": EventStudy,
  "fixed-effects": FixedEffects,
  "regression-discontinuity": RegressionDiscontinuity,
  "causal-diagram": CausalDiagram,
  // micro sketch explainers
  "reaction-functions": ReactionFunctions,
  "profit-bars": ProfitBars,
  "uniform-pricing": UniformPricing,
  "structure-comparison": StructureComparison,
  "payoff-matrix": PayoffMatrix,
  "mixed-strategy-br": MixedStrategyBR,
  "bundling": Bundling,
  "lemons-threshold": LemonsThreshold,
  "risk-aversion": RiskAversion,
  "signaling": Signaling,
  "elasticity-mr": ElasticityMR,
  "double-marginalisation": DoubleMarginalisation,
  "complementary-firms": ComplementaryFirms,
  "merger-surplus": MergerSurplus,
  "commons-utility": CommonsUtility,
  "competitive-market": CompetitiveMarket,
  "second-degree-pd": SecondDegreePD,
  "government-channel": GovernmentChannel,
  "coffee-monopoly": CoffeeMonopoly,
  "separate-tariffs": SeparateTariffs,
  "tariff-price-vs-a": TariffPriceVsA,
  // maths A (calculus) explainers
  "calc-function-family": CalcFunctionFamily,
  "calc-transformations": CalcTransformations,
  "calc-limit-approach": CalcLimitApproach,
  "calc-continuity-join": CalcContinuityJoin,
  "calc-asymptotes": CalcAsymptotes,
  "calc-euler-limit": CalcEulerLimit,
  "calc-tangent-slope": CalcTangentSlope,
  "calc-derivative-graph": CalcDerivativeGraph,
  "calc-differentiability": CalcDifferentiability,
  "calc-marginal-cost": CalcMarginalCost,
  "calc-extrema": CalcExtrema,
  "calc-concavity": CalcConcavity,
  "calc-optimisation": CalcOptimisation,
  "calc-riemann": CalcRiemann,
  "calc-accumulation": CalcAccumulation,
  "calc-investigation": CalcInvestigation,
  // micro I (consumer theory) explainers
  "consumer-choice": ConsumerChoice,
  "stats-power": StatsPowerTest,
  "macro-k-check": MacroKCheck,
  "finance-npv-profile": FinanceNpvProfile,
  "mathsb-function-study": MathsBFunctionStudy,
  // micro II explainers
  "microii-price-control": MicroIIPriceControl,
  "microii-edgeworth": MicroIIEdgeworth,
  "microii-ppf": MicroIIPpf,
  "microii-public-good": MicroIIPublicGood,
  // intro econometrics explainers
  "econ-t-test": EconTTest,
  "econ-x2-models": EconX2Models,
  "econ-heteroskedasticity": EconHeteroskedasticity,
  // macro II explainers
  "macroii-islm": MacroIIIsLm,
  "macroii-mundell-fleming": MacroIIMundellFleming,
  "macroii-adas": MacroIIAdAs,
  "sql-joins": SqlJoins,
  "sql-group-by": SqlGroupBy,
  "legal-cap-table": LegalCapTable,
  "accounting-safe-cap-table": AccountingSafeCapTable,
  "legal-esop-timeline": LegalEsopTimeline,
  "ds-precision-recall": DsPrecisionRecall,
  "excel-lookup": ExcelLookup,
  "dm-attribution": DmAttribution,
  // maths B explainers
  "mathsb-global-extrema": MathsBGlobalExtrema,
  "mathsb-fence-optimum": MathsBFenceOptimum,
  "mathsb-log-inverse": MathsBLogInverse,
  "mathsb-implicit-circle": MathsBImplicitCircle,
  "mathsb-contour-map": MathsBContourMap,
  "mathsb-partial-slice": MathsBPartialSlice,
  "mathsb-differential": MathsBDifferential,
  "mathsb-critical-types": MathsBCriticalTypes,
  "mathsb-lagrange": MathsBLagrange,
  "mathsb-linear-systems": MathsBLinearSystems,
  "mathsb-row-reduction": MathsBRowReduction,
  "mathsb-parameter-system": MathsBParameterSystem,
};

// Every registered type, for the /dev/graphs gallery.
export const GRAPH_TYPES = Object.keys(GRAPHS);
