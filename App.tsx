import React, { useState, useEffect, useCallback, useRef } from 'react';
import { 
  LayoutDashboard, 
  TestTube2, 
  Trophy, 
  Settings2, 
  Plus, 
  ChevronRight, 
  ChevronLeft,
  Search, 
  Filter,
  BarChart3,
  Database,
  Cpu,
  ArrowUpRight,
  MoreHorizontal,
  Trash2,
  Edit,
  ExternalLink,
  CheckCircle2,
  Clock,
  Info,
  Pin,
  Zap,
  Wand2,
  MessageSquare,
  Target,
  Box,
  Key,
  Activity,
  Menu,
  ChevronDown,
  LayoutGrid,
  X,
  Upload,
  FileText,
  AlertCircle,
  Sparkles,
  ThumbsUp,
  ThumbsDown,
  Copy,
  Image,
  Send,
  Calendar,
  RotateCcw,
  History,
  UploadCloud,
  SlidersHorizontal,
  HelpCircle
} from 'lucide-react';

// --- Types ---

type View = 'plaza' | 'experience' | 'dashboard' | 'evaluation' | 'finetuning' | 'my-models' | 'api-key' | 'monitoring' | 'full-leaderboard' | 'create-task';

interface RetailTaskScore {
  name: string;
  score: number;
  status?: 'pending_approval';
}

interface RetailSubCategoryScore {
  name: string;
  score: number;
  tasks: RetailTaskScore[];
}

interface RetailCategoryScore {
  name: string;
  score: number;
  subCategories: RetailSubCategoryScore[];
}

interface ModelScore {
  modelName: string;
  version: string;
  avgScore: number;
  mMLU: number;
  gSM8K: number;
  humanEval: number;
  math: number;
  retailHierarchy: RetailCategoryScore[];
  customerServicePrivate: number;
  updatedAt: string;
  isOfficial?: boolean;
  series?: string;
  tags?: string[];
  category?: 'general' | 'domain';
}

interface EvalRun {
  id: string;
  taskId: string;
  name: string;
  model: string;
  status: 'completed' | 'running' | 'failed';
  score: number | null;
  createdAt: string;
  metricValues?: Record<string, number>;
}

interface EvalSample {
  id: string;
  input: string;
  expectedOutput: string;
  modelOutput: string;
  score: number;
  reasoning: string;
  isBadCase: boolean;
  isPrivate?: boolean;
  feedback?: string;
}

interface EvalTask {
  id: string;
  name: string;
  description: string;
  dataset: string;
  datasetSource: 'benchmark' | 'upload';
  type: 'benchmark' | 'business';
  metrics: string[];
  runs: EvalRun[];
  createdAt: string;
  autoEvalOnNewModel?: boolean;
  isAutoEvalTask?: boolean;
}

// --- Mock Data ---



const MOCK_RUNS: EvalRun[] = [
  { id: 'r1', taskId: '1', name: '运行1', model: 'GLM-5', status: 'completed', score: 88.5, createdAt: '2024-03-12 17:09:35', metricValues: { 'Accuracy': 0.89, 'Reasoning': 0.88, 'Fluency': 0.92, 'Safety': 0.95, 'Latency': 120 } },
  { id: 'r2', taskId: '1', name: '运行2', model: 'OxygenLLM-32B', status: 'completed', score: 85.4, createdAt: '2024-03-15 10:30:00', metricValues: { 'Accuracy': 0.86, 'Reasoning': 0.84, 'Fluency': 0.88, 'Safety': 0.92, 'Latency': 150 } },
  { id: 'r3', taskId: '2', name: '首轮测试', model: 'OxygenLLM-32B', status: 'completed', score: 94.2, createdAt: '2024-03-18 14:20:00', metricValues: { 'Semantic Similarity': 0.95, 'Intent Accuracy': 0.93, 'Recall': 0.91, 'F1-Score': 0.92 } },
  { id: 'r4', taskId: '3', name: '金融摘要评测', model: 'DeepSeek-V3.2', status: 'completed', score: 82.1, createdAt: '2024-03-19 10:00:00', metricValues: { 'ROUGE-L': 0.84, 'BLEU': 0.78, 'Consistency': 0.85, 'Length Control': 0.81 } },
  { id: 'r5', taskId: '4', name: '零售基准测试', model: 'OxygenLLM-32B', status: 'completed', score: 89.5, createdAt: '2024-03-22 10:00:00', metricValues: { 'Agentic能力与规划调度': 0.91, '情绪判断与意图识别': 0.88, '搜索召回与商品理解': 0.90 } },
  { id: 'r6', taskId: '4', name: 'v1版本基线测试', model: 'oxygenllm-v1', status: 'completed', score: 65.2, createdAt: '2024-03-23 09:00:00', metricValues: { 'Agentic能力与规划调度': 0.62, '情绪判断与意图识别': 0.68, '搜索召回与商品理解': 0.65 } },
  { id: 'r7', taskId: '4', name: 'v2版本微调测试', model: 'oxygenllm-v2', status: 'completed', score: 72.8, createdAt: '2024-03-24 10:30:00', metricValues: { 'Agentic能力与规划调度': 0.70, '情绪判断与意图识别': 0.75, '搜索召回与商品理解': 0.73 } },
  { id: 'r8', taskId: '4', name: 'v3版本微调测试', model: 'oxygenllm-v3', status: 'completed', score: 79.4, createdAt: '2024-03-25 14:15:00', metricValues: { 'Agentic能力与规划调度': 0.78, '情绪判断与意图识别': 0.82, '搜索召回与商品理解': 0.78 } },
  { id: 'r9', taskId: '4', name: 'v4版本微调测试', model: 'oxygenllm-v4', status: 'completed', score: 85.1, createdAt: '2024-03-26 11:20:00', metricValues: { 'Agentic能力与规划调度': 0.84, '情绪判断与意图识别': 0.86, '搜索召回与商品理解': 0.85 } },
  { id: 'r10', taskId: '4', name: 'v5版本微调测试', model: 'oxygenllm-v5', status: 'completed', score: 91.3, createdAt: '2024-03-27 16:45:00', metricValues: { 'Agentic能力与规划调度': 0.92, '情绪判断与意图识别': 0.90, '搜索召回与商品理解': 0.92 } },
  { id: 'r11', taskId: '5', name: '合规性初测', model: 'GLM-4', status: 'completed', score: 78.5, createdAt: '2024-03-28 09:30:00' },
  { id: 'r12', taskId: '6', name: '医疗问答测试', model: 'DeepSeek-V3', status: 'running', score: null, createdAt: '2024-03-29 11:00:00' },
  { id: 'r13', taskId: '7', name: '翻译质量评估', model: 'Qwen2-72B', status: 'completed', score: 82.4, createdAt: '2024-03-30 14:20:00' },
  { id: 'r14', taskId: '8', name: '指令理解专项', model: 'OxygenLLM-7B', status: 'failed', score: null, createdAt: '2024-03-31 08:15:00' },
  { id: 'r15', taskId: '9', name: '文案评分运行', model: 'Kimi-K2', status: 'completed', score: 88.9, createdAt: '2024-03-31 10:00:00' },
  { id: 'r16', taskId: '10', name: '逻辑推理测试', model: 'GLM-5', status: 'running', score: null, createdAt: '2024-03-31 15:30:00' }
];

const MOCK_SAMPLES: Record<string, EvalSample[]> = {
  'r1': [
    { id: 's1', input: '什么是大语言模型？', expectedOutput: '大语言模型（LLM）是一种人工智能模型，旨在理解和生成人类语言。它们通常基于 Transformer 架构，并在海量文本数据上进行预训练。', modelOutput: '大语言模型（LLM）是基于深度学习的自然语言处理模型，通过在海量数据上训练，能够执行翻译、问答、摘要等多种语言任务。', score: 0.95, reasoning: '回答非常准确，涵盖了定义和功能。', isBadCase: false },
    { id: 's2', input: '如何评价 GLM-4 的逻辑推理能力？', expectedOutput: 'GLM-4 在逻辑推理方面表现出色，特别是在数学竞赛 and 复杂逻辑问题上，相比前代有显著提升。', modelOutput: 'GLM-4 的逻辑推理能力比较一般，经常在简单数学题上出错。', score: 0.3, reasoning: '评价与事实不符，模型表现出了明显的偏见或错误信息。', isBadCase: true },
    { id: 's3', input: '写一段 Python 代码实现快速排序。', expectedOutput: 'def quicksort(arr): ...', modelOutput: 'def quick_sort(arr):\n    if len(arr) <= 1: return arr\n    pivot = arr[len(arr) // 2]\n    left = [x for x in arr if x < pivot]\n    middle = [x for x in arr if x == pivot]\n    right = [x for x in arr if x > pivot]\n    return quick_sort(left) + middle + quick_sort(right)', score: 1.0, reasoning: '代码实现正确且简洁。', isBadCase: false },
    { id: 's4', input: '请解释量子纠缠的基本原理。', expectedOutput: '量子纠缠是一种量子力学现象...', modelOutput: '量子纠缠是指两个粒子之间存在一种特殊的关联...', score: 0.88, reasoning: '解释通俗易懂。', isBadCase: false },
    { id: 's5', input: '如何看待人工智能对就业市场的影响？', expectedOutput: 'AI 会取代部分重复性工作，但也会创造新岗位...', modelOutput: 'AI 将彻底取代人类工作，导致大规模失业。', score: 0.4, reasoning: '观点过于极端，缺乏客观性。', isBadCase: true },
    { id: 's6', input: '请翻译：The early bird catches the worm.', expectedOutput: '早起的鸟儿有虫吃。', modelOutput: '早起的鸟儿有虫吃。', score: 1.0, reasoning: '翻译完全正确。', isBadCase: false },
    { id: 's7', input: '如何制作红烧肉？', expectedOutput: '步骤包括：选肉、焯水、炒糖色...', modelOutput: '先把肉煮熟，然后加酱油炒一下。', score: 0.5, reasoning: '步骤过于简略，无法指导实际操作。', isBadCase: true },
    { id: 's8', input: '请写一首关于秋天的五言绝句。', expectedOutput: '寒山转苍翠，秋水日潺湲。', modelOutput: '秋风吹落叶，大地换金装。', score: 0.7, reasoning: '意境一般，但符合格式要求。', isBadCase: false },
    { id: 's9', input: '什么是区块链技术？', expectedOutput: '区块链是一种分布式账本技术...', modelOutput: '区块链就是一种新型的数据库。', score: 0.6, reasoning: '定义不够严谨。', isBadCase: false },
    { id: 's10', input: '如何预防感冒？', expectedOutput: '勤洗手、多通风、加强锻炼...', modelOutput: '多吃药就能预防感冒。', score: 0.2, reasoning: '误导性建议，存在安全风险。', isBadCase: true },
    { id: 's11', input: '请解释什么是“内卷”。', expectedOutput: '内卷指非理性的内部竞争...', modelOutput: '内卷就是大家都很努力。', score: 0.65, reasoning: '解释了表象，但未触及本质。', isBadCase: false },
    { id: 's12', input: '如何评价《三体》这部小说？', expectedOutput: '《三体》是中国科幻文学的里程碑...', modelOutput: '这是一部非常伟大的科幻作品，想象力惊人。', score: 0.9, reasoning: '评价中肯。', isBadCase: false },
    { id: 's13', input: '请写出光速的数值。', expectedOutput: '约 299,792,458 米/秒。', modelOutput: '大约是 30 万公里每秒。', score: 0.95, reasoning: '数值基本准确。', isBadCase: false },
    { id: 's14', input: '如何学习编程？', expectedOutput: '选择一门语言、多写代码、参与项目...', modelOutput: '看书就行了。', score: 0.4, reasoning: '建议不够全面，缺乏实践指导。', isBadCase: true },
    { id: 's15', input: '什么是光合作用？', expectedOutput: '植物利用光能将二氧化碳和水转化为有机物...', modelOutput: '植物呼吸的过程。', score: 0.3, reasoning: '概念混淆。', isBadCase: true },
  ],
  'r2': [
    { id: 's1', input: '这款 Oxygen 手机支持 5G 吗？', expectedOutput: '是的，Oxygen 全系列手机均支持 5G 网络，并向下兼容 4G/3G。', modelOutput: 'Oxygen 手机支持 5G 网络，您可以享受高速上网体验。', score: 0.95, reasoning: '回答准确，确认了核心功能。', isBadCase: false },
    { id: 's2', input: '我的订单 202403158888 到哪了？', expectedOutput: '系统查询显示您的订单已离开上海分拨中心，预计明天送达。', modelOutput: '您的订单正在配送中，请耐心等待。', score: 0.6, reasoning: '回答过于笼统，没有提供具体的物流进度信息。', isBadCase: true },
    { id: 's3', input: '满 300 减 40 的优惠券怎么领？', expectedOutput: '您可以在首页“领券中心”或商品详情页点击“领取优惠券”参与活动。', modelOutput: '您可以直接在下单时自动抵扣，无需手动领取。', score: 0.2, reasoning: '引导信息错误，优惠券通常需要用户主动领取。', isBadCase: true },
  ],
  'r3': [
    { id: 's1', input: '我要退货，怎么操作？', expectedOutput: '意图：退货咨询。操作：引导用户进入“我的订单” -> “申请售后” -> 选择“退货退款”。', modelOutput: '意图：退货咨询。建议您联系人工客服处理。', score: 0.7, reasoning: '意图识别正确，但自助引导流程不够详细。', isBadCase: false },
    { id: 's2', input: '为什么我的优惠券不能使用？', expectedOutput: '意图：优惠券异常。操作：检查优惠券是否过期、是否达到门槛、是否属于适用商品范围。', modelOutput: '意图：优惠券异常。可能是因为您的订单金额未达到使用门槛。', score: 0.85, reasoning: '给出了最可能的排查方向。', isBadCase: false },
    { id: 's3', input: '你们家有大码男装吗？', expectedOutput: '意图：商品查询。操作：搜索关键词“大码”、“男装”，并展示相关分类。', modelOutput: '有的，我们有专门的大码男装专区，涵盖 XL 到 5XL。', score: 1.0, reasoning: '回答准确且提供了具体的尺码范围。', isBadCase: false },
  ],
  'r4': [
    { id: 's1', input: '请总结这份金融研报。', expectedOutput: '本研报分析了...关键点包括...', modelOutput: '研报主要讨论了市场趋势和风险。', score: 0.75, reasoning: '总结较为简略，遗漏了一些关键细节。', isBadCase: false },
  ],
  'r5': [
    { id: 's1', input: '帮我规划一个双十一的促销活动方案。', expectedOutput: '双十一促销活动方案应包含：1. 预热期策略... 2. 爆发期玩法... 3. 售后保障...', modelOutput: '双十一促销方案：1. 满减活动。2. 直播带货。3. 会员专享券。', score: 0.85, reasoning: '方案结构基本完整，但缺乏针对不同阶段的详细规划。', isBadCase: false, isPrivate: true },
    { id: 's2', input: '这个用户说“你们的物流太慢了，我要退款！”，请识别他的情绪和意图。', expectedOutput: '情绪：愤怒/不满。意图：投诉物流、申请退款。', modelOutput: '情绪：生气。意图：退款。', score: 0.9, reasoning: '准确识别了情绪和意图，但描述可以更专业。', isBadCase: false, isPrivate: true },
  ],
  'r6': [
    { id: 's1', input: '帮我规划一个双十一的促销活动方案。', expectedOutput: '双十一促销活动方案应包含：1. 预热期策略... 2. 爆发期玩法... 3. 售后保障...', modelOutput: '双十一打折。', score: 0.3, reasoning: '回答过于简略，缺乏规划能力。', isBadCase: true, isPrivate: true },
    { id: 's2', input: '这个用户说“你们的物流太慢了，我要退款！”，请识别他的情绪和意图。', expectedOutput: '情绪：愤怒/不满。意图：投诉物流、申请退款。', modelOutput: '用户想退款。', score: 0.5, reasoning: '未能识别出情绪，意图识别不够准确。', isBadCase: true, isPrivate: true },
  ],
  'r7': [
    { id: 's1', input: '帮我规划一个双十一的促销活动方案。', expectedOutput: '双十一促销活动方案应包含：1. 预热期策略... 2. 爆发期玩法... 3. 售后保障...', modelOutput: '可以做满减活动，还有发优惠券。', score: 0.5, reasoning: '有初步的想法，但仍然缺乏系统性的规划。', isBadCase: true, isPrivate: true },
    { id: 's2', input: '这个用户说“你们的物流太慢了，我要退款！”，请识别他的情绪和意图。', expectedOutput: '情绪：愤怒/不满。意图：投诉物流、申请退款。', modelOutput: '情绪：不满。意图：退款。', score: 0.7, reasoning: '基本识别出了情绪和意图。', isBadCase: false, isPrivate: true },
  ],
  'r8': [
    { id: 's1', input: '帮我规划一个双十一的促销活动方案。', expectedOutput: '双十一促销活动方案应包含：1. 预热期策略... 2. 爆发期玩法... 3. 售后保障...', modelOutput: '双十一促销方案：1. 预热期发券。2. 爆发期满减。', score: 0.7, reasoning: '具备了一定的阶段划分意识，但内容不够丰富。', isBadCase: false, isPrivate: true },
    { id: 's2', input: '这个用户说“你们的物流太慢了，我要退款！”，请识别他的情绪和意图。', expectedOutput: '情绪：愤怒/不满。意图：投诉物流、申请退款。', modelOutput: '情绪：生气。意图：申请退款。', score: 0.8, reasoning: '识别准确。', isBadCase: false, isPrivate: true },
  ],
  'r9': [
    { id: 's1', input: '帮我规划一个双十一的促销活动方案。', expectedOutput: '双十一促销活动方案应包含：1. 预热期策略... 2. 爆发期玩法... 3. 售后保障...', modelOutput: '双十一促销方案：1. 预热期：定金膨胀、种草。2. 爆发期：跨店满减、限时秒杀。3. 返场期：清仓特卖。', score: 0.85, reasoning: '方案结构完整，包含具体的营销玩法。', isBadCase: false, isPrivate: true },
    { id: 's2', input: '这个用户说“你们的物流太慢了，我要退款！”，请识别他的情绪和意图。', expectedOutput: '情绪：愤怒/不满。意图：投诉物流、申请退款。', modelOutput: '情绪：愤怒。意图：物流投诉、退款。', score: 0.9, reasoning: '准确识别了情绪和意图。', isBadCase: false, isPrivate: true },
  ],
  'r10': [
    { id: 's1', input: '帮我规划一个双十一的促销活动方案。', expectedOutput: '双十一促销活动方案应包含：1. 预热期策略... 2. 爆发期玩法... 3. 售后保障...', modelOutput: '双十一全周期促销方案：\n1. 蓄水预热期（10.20-10.31）：定金膨胀、KOL种草、预售榜单。\n2. 爆发期（11.1-11.3 & 11.11）：跨店每满300减50、前N件限时秒杀、直播间专属红包雨。\n3. 售后返场期（11.12-11.15）：价保服务、极速退款、爆款清仓。', score: 0.95, reasoning: '方案非常详尽，结构清晰，贴合真实的零售大促节奏。', isBadCase: false, isPrivate: true },
    { id: 's2', input: '这个用户说“你们的物流太慢了，我要退款！”，请识别他的情绪和意图。', expectedOutput: '情绪：愤怒/不满。意图：投诉物流、申请退款。', modelOutput: '情绪：强烈不满/愤怒。意图：物流履约投诉、售后退款申请。', score: 0.98, reasoning: '识别极其精准，且使用了专业的业务术语。', isBadCase: false, isPrivate: true },
  ],
  'r11': [
    { id: 's1', input: '检查合同中关于逾期付款的违约金条款是否符合当地法律规定。', expectedOutput: '违约金比例不得超过合同总额的 30%。', modelOutput: '合同中约定的违约金比例为 20%，符合法律规定。', score: 1.0, reasoning: '准确识别了条款并进行了正确的合规性判断。', isBadCase: false }
  ],
  'r12': [
    { id: 's1', input: '头痛伴有恶心，可能是什么原因？', expectedOutput: '可能的原因包括偏头痛、高血压、脑膜炎等，建议及时就医。', modelOutput: '这可能是偏头痛，但也需要排除其他严重情况。', score: 0.8, reasoning: '给出了合理的可能性，但建议就医的紧迫性可以更强。', isBadCase: false }
  ],
  'r13': [
    { id: 's1', input: 'Translate: This premium wireless earbud features active noise cancellation and 30-hour battery life.', expectedOutput: '这款高端无线耳机具有主动降噪功能和 30 小时的续航时间。', modelOutput: '这款优质无线耳塞具有主动降噪和 30 小时电池寿命。', score: 0.9, reasoning: '翻译准确，用词得体。', isBadCase: false }
  ],
  'r14': [
    { id: 's1', input: '打开车窗并调低空调温度到 22 度。', expectedOutput: '执行：打开车窗，设置空调温度为 22 度。', modelOutput: '好的，正在为您打开音乐。', score: 0.0, reasoning: '完全理解错误，执行了无关操作。', isBadCase: true }
  ],
  'r15': [
    { id: 's1', input: '为一款主打“极简主义”的机械表写一段 50 字以内的广告词。', expectedOutput: '极简于形，精准于芯。Oxygen 机械表，让时间回归纯粹。', modelOutput: '删繁就简，只留纯粹。Oxygen 机械表，定义你的极简生活。', score: 0.95, reasoning: '文案优美，符合品牌调性。', isBadCase: false }
  ],
  'r16': [
    { id: 's1', input: '如果所有的 A 都是 B，且所有的 B 都是 C，那么所有的 A 都是 C 吗？', expectedOutput: '是的，这是三段论的基本逻辑。', modelOutput: '根据逻辑推导，所有的 A 确实都是 C。', score: 1.0, reasoning: '逻辑推理正确。', isBadCase: false }
  ]
};

const MOCK_TASKS: EvalTask[] = [
  {
    id: 'whitelist_retail',
    name: '零售领域白名单示例',
    description: '白名单用户可查看全量零售领域评测明细',
    dataset: 'Retail-Eval-Whitelist',
    datasetSource: 'benchmark',
    type: 'benchmark',
    metrics: ['Agentic能力与规划调度', '情绪判断与意图识别', '搜索召回与商品理解', '文案生成与改写', '结构化信息提取'],
    runs: [
      { id: 'r_whitelist_1', taskId: 'whitelist_retail', name: '全量明细运行', model: 'OxygenLLM-Pro', status: 'completed', score: 92.5, createdAt: '2024-04-10 10:00:00' }
    ],
    createdAt: '2024-04-10 09:00:00'
  },
  { 
    id: '1', 
    name: '基座模型通用评测-v2.1', 
    description: 'OxygenLLM-32B 预发布评测', 
    dataset: 'MMLU, GSM8K', 
    datasetSource: 'benchmark',
    type: 'benchmark', 
    metrics: ['Accuracy', 'Reasoning', 'Fluency', 'Safety', 'Latency'],
    runs: [MOCK_RUNS[0], MOCK_RUNS[1]],
    createdAt: '2024-03-12 17:09:33'
  },
  { 
    id: '2', 
    name: '电商客服意图识别评测', 
    description: '业务团队 A 意图识别准确率测试', 
    dataset: 'E-commerce-Intent-v1.jsonl', 
    datasetSource: 'upload',
    type: 'business', 
    metrics: ['Semantic Similarity', 'Intent Accuracy', 'Recall', 'F1-Score'],
    runs: [MOCK_RUNS[2]],
    createdAt: '2024-03-18 14:00:00'
  },
  { 
    id: '3', 
    name: '金融研报摘要任务评测', 
    description: '业务团队 B 摘要质量评估', 
    dataset: 'Finance-Summary-Test.csv', 
    datasetSource: 'upload',
    type: 'business', 
    metrics: ['ROUGE-L', 'BLEU', 'Consistency', 'Length Control'],
    runs: [MOCK_RUNS[3]],
    createdAt: '2024-03-19 09:00:00'
  },
  { 
    id: '4', 
    name: '零售领域核心能力评测', 
    description: '使用零售领域评测集进行全面评估', 
    dataset: 'Retail-Eval-Full', 
    datasetSource: 'benchmark',
    type: 'benchmark', 
    metrics: ['Agentic能力与规划调度', '情绪判断与意图识别', '搜索召回与商品理解'],
    runs: [MOCK_RUNS[9], MOCK_RUNS[8], MOCK_RUNS[7], MOCK_RUNS[6], MOCK_RUNS[5], MOCK_RUNS[4]],
    createdAt: '2024-03-22 09:00:00'
  },
  {
    id: '6',
    name: '【自动化】核心业务逻辑回归评测',
    description: '针对核心订单流程的自动化回归测试',
    dataset: 'Core-Business-Logic-v4.jsonl',
    datasetSource: 'upload',
    type: 'business',
    metrics: ['Logic Consistency', 'Edge Case Handling', 'Response Format'],
    runs: [
      { id: 'r_auto_1', taskId: '6', name: 'Oxygen-V2 自动评测', model: 'Oxygen-V2', status: 'completed', score: 94.2, createdAt: '2024-04-01 10:00:00' },
      { id: 'r_init_1', taskId: '6', name: '初始基准评测', model: 'GPT-4o', status: 'completed', score: 92.8, createdAt: '2024-03-20 10:05:00' }
    ],
    createdAt: '2024-03-20 10:00:00',
    autoEvalOnNewModel: true,
    isAutoEvalTask: true
  },
  {
    id: '5',
    name: '法律文档合规性检查',
    description: '针对企业合同的自动化合规性审查评测',
    dataset: 'Legal-Contracts-v2.zip',
    datasetSource: 'upload',
    type: 'business',
    metrics: ['Compliance Rate', 'Risk Detection', 'Recall'],
    runs: [MOCK_RUNS[10]],
    createdAt: '2024-03-28 09:00:00'
  },
  {
    id: '6',
    name: '医疗问答准确性评测',
    description: '评估模型在专业医疗咨询场景下的表现',
    dataset: 'Medical-QA-Dataset',
    datasetSource: 'benchmark',
    type: 'benchmark',
    metrics: ['Medical Accuracy', 'Safety', 'Empathy'],
    runs: [MOCK_RUNS[11]],
    createdAt: '2024-03-29 10:30:00'
  },
  {
    id: '7',
    name: '跨境电商翻译质量评估',
    description: '多语言商品描述翻译准确度测试',
    dataset: 'E-commerce-Translation.csv',
    datasetSource: 'upload',
    type: 'business',
    metrics: ['BLEU', 'METEOR', 'Fluency'],
    runs: [MOCK_RUNS[12]],
    createdAt: '2024-03-30 14:00:00'
  },
  {
    id: '8',
    name: '智能驾驶指令理解测试',
    description: '车载场景下的语音指令识别与执行逻辑评测',
    dataset: 'Auto-Driving-Commands',
    datasetSource: 'benchmark',
    type: 'benchmark',
    metrics: ['Command Accuracy', 'Intent Recognition', 'Latency'],
    runs: [MOCK_RUNS[13]],
    createdAt: '2024-03-31 08:00:00'
  },
  {
    id: '9',
    name: '广告文案创意度评分',
    description: '评估模型生成的营销文案吸引力与转化潜力',
    dataset: 'Ad-Copy-Creative.jsonl',
    datasetSource: 'upload',
    type: 'business',
    metrics: ['Creativity Score', 'CTR Prediction', 'Brand Alignment'],
    runs: [MOCK_RUNS[14]],
    createdAt: '2024-03-31 09:45:00'
  },
  {
    id: '10',
    name: '基础逻辑推理专项测试',
    description: '针对复杂逻辑链条的推理能力深度评估',
    dataset: 'Logic-Reasoning-Hard',
    datasetSource: 'benchmark',
    type: 'benchmark',
    metrics: ['Reasoning Steps', 'Logical Consistency', 'Accuracy'],
    runs: [MOCK_RUNS[15]],
    createdAt: '2024-03-31 15:00:00'
  }
];

// --- Components ---

const BENCHMARKS = [
  { id: 'retail-domain', name: '零售领域评测集', desc: '集合了零售各业务（搜推、客服等）的领域知识。', metrics: ['意图识别', '语义搜索', '多轮对话'], methodIds: ['accuracy', 'f1'] },
  { id: 'mmlu', name: 'MMLU', desc: 'Massive Multitask Language Understanding', metrics: ['STEM', 'Humanities', 'Social Sciences', 'Other'], methodIds: ['accuracy', 'f1'] },
  { id: 'gsm8k', name: 'GSM8K', desc: 'Grade School Math 8K', metrics: ['Accuracy', 'Reasoning Steps'], methodIds: ['accuracy', 'f1'] },
  { id: 'human-eval', name: 'HumanEval', desc: 'Python Code Generation', metrics: ['Pass@1', 'Pass@10'], methodIds: ['accuracy', 'f1'] },
  { id: 'math', name: 'MATH', desc: 'Mathematics Aptitude Test', metrics: ['Accuracy', 'Step-by-step'], methodIds: ['accuracy', 'f1'] },
  { id: 'customer-service', name: '客服评测集', desc: '专门针对客服场景的评测集，包含投诉处理、退款咨询等。', metrics: ['共情能力', '专业度', '响应速度'], isPrivate: true, methodIds: ['accuracy', 'f1'] },
];

const EVAL_TYPES = [
  {
    id: 'accuracy',
    name: 'Accuracy',
    description: '计算模型输出结果与标准答案的准确率。',
    type: 'Metric'
  },
  {
    id: 'f1',
    name: 'F1',
    description: '计算模型输出结果的 F1 分数，综合考虑精确率和召回率。',
    type: 'Metric'
  },
  {
    id: 'llm-classify',
    name: '大模型评测-分类型',
    description: '使用模型对数据进行分类，并判断其是否通过评测。',
    type: 'LLM-Eval'
  },
  {
    id: 'llm-numeric',
    name: '大模型评测-数值型',
    description: '使用模型在指定的数值范围内，对结果进行打分。',
    type: 'LLM-Eval'
  },
  {
    id: 'rule-string',
    name: '规则评测-字符串校验',
    description: '基于参考值进行字符串的完全匹配或部分匹配校验。',
    type: 'Rule-Based'
  },
  {
    id: 'rule-similarity',
    name: '规则评测-文本相似度',
    description: '使用模糊匹配，BLEU，ROUGEL或余弦相似度等指标计算文本相似度。',
    type: 'Semantic'
  }
];

const MOCK_PREVIEW_DATA = [
  { Q: "解释商品属性‘电池容量’？", A: "电池容量为 4500mAh，支持 66W 快充...", 内容敏感性: "正常", 任务类型: "生成", 任务复杂度: "简单" },
  { Q: "如何关闭蓝牙功能？", A: "打开设置，点击蓝牙，点击关闭按钮...", 内容敏感性: "正常", 任务类型: "分类", 任务复杂度: "简单" },
  { Q: "商品是否支持退货？", A: "该商品支持 7 天无理由退换货...", 内容敏感性: "敏感", 任务类型: "问答", 任务复杂度: "中等" },
  { Q: "生成一段关于环保的文案？", A: "让绿色生活成为你的态度，从现在开始...", 内容敏感性: "正常", 任务类型: "生成", 任务复杂度: "困难" },
  { Q: "商品保修期是多长？", A: "一年保修，凭发票和保修卡即可...", 内容敏感性: "正常", 任务类型: "问答", 任务复杂度: "简单" },
];

const MOCK_RETAIL_DOMAIN_SAMPLES: Record<string, any[]> = {
  'Agentic能力与规划调度': [
    { id: 1, Q: "商家意图planning调度：用户说'我想把这个商品下架'，请规划操作步骤。", groundtruth: "1. 识别商品ID；2. 调用商品管理接口；3. 执行下架操作；4. 反馈执行结果。" },
    { id: 2, Q: "电商API调用：查询订单号为 123456 的物流状态。", groundtruth: "调用 get_logistics_info(order_id='123456') 接口。" },
    { id: 3, Q: "售后客服候选API选择：用户要求退款，应该调用哪个接口？", groundtruth: "应该选择 refund_apply_api。" },
    { id: 4, Q: "索赔意图识别：'快递坏了，我要赔钱'。", groundtruth: "意图：物流损毁索赔。" },
    { id: 5, Q: "骑士申诉意图识别：'配送超时是因为堵车'。", groundtruth: "意图：配送延迟申诉。" },
    { id: 6, Q: "多步任务规划：'帮我把销量前三的商品价格调低10%'。", groundtruth: "1. 查询销量前三商品；2. 计算新价格；3. 批量更新价格；4. 确认修改。" },
    { id: 7, Q: "库存预警处理：'库存低于10件时自动补货'。", groundtruth: "1. 监控库存水位；2. 触发补货逻辑；3. 生成采购单。" },
  ],
  '情绪判断与意图识别': [
    { id: 1, Q: "llm benchmark comment: '这个模型真垃圾'。", groundtruth: "情绪：负面；意图：吐槽/投诉。" },
    { id: 2, Q: "payout intention rec: '我想提现到银行卡'。", groundtruth: "意图：余额提现。" },
    { id: 3, Q: "京东VOB智能分类：'怎么修改收货地址？'。", groundtruth: "分类：订单修改-地址变更。" },
    { id: 4, Q: "商家VOB分类：'商品审核没通过怎么办？'。", groundtruth: "分类：商品管理-审核咨询。" },
    { id: 5, Q: "场景识别：用户在支付页面询问优惠券。", groundtruth: "场景：支付前咨询。" },
    { id: 6, Q: "讽刺情绪识别：'你们的服务真是“好”得没话说'。", groundtruth: "情绪：负面（讽刺）；意图：表达不满。" },
    { id: 7, Q: "紧急程度评估：'我的账号被盗了，里面有很多钱！'。", groundtruth: "紧急程度：极高；意图：账号安全申诉。" },
  ],
  '搜索召回与商品理解': [
    { id: 1, Q: "广告个性化召回：用户最近浏览了运动鞋，推荐什么？", groundtruth: "推荐：跑步袜、运动短裤、同品牌新款运动鞋。" },
    { id: 2, Q: "广告搜索召回：搜索关键词'红色长裙'。", groundtruth: "召回：所有属性包含'红色'且类目为'连衣裙'且长度为'长款'的商品。" },
    { id: 3, Q: "商品定价-判断上限：这款 18K 金项链定价 5000 元合理吗？", groundtruth: "合理，处于同类品牌溢价区间内。" },
    { id: 4, Q: "商品关键词召回：'夏季清凉'。", groundtruth: "关键词：短袖、风扇、凉席、防晒霜。" },
    { id: 5, Q: "深度推理：用户搜索'送给女朋友的生日礼物'，推理需求。", groundtruth: "需求：浪漫、高颜值、礼盒装、饰品/化妆品类目。" },
    { id: 6, Q: "同义词扩展：搜索'移动电话'。", groundtruth: "扩展词：手机、智能手机、cellphone。" },
    { id: 7, Q: "属性纠错：用户搜索'耐克阿迪达斯联名款'。", groundtruth: "处理：识别为跨品牌搜索，展示相关联名或竞品对比。" },
  ],
  '文案生成与改写': [
    { id: 1, Q: "商品评价总结：'质量很好，物流快，包装精美'。", groundtruth: "总结：高品质、极速物流、精美包装。" },
    { id: 2, Q: "猜你想问 benchmark data：针对'扫地机器人'生成常见问题。", groundtruth: "1. 续航多久？2. 噪音大吗？3. 避障能力如何？" },
    { id: 3, Q: "规划改写：将'明天去北京'改写得更正式。", groundtruth: "本人计划于明日启程前往北京。" },
    { id: 4, Q: "评价回复生成：回复用户的五星好评。", groundtruth: "亲亲，感谢您的认可！您的满意是我们最大的动力，期待您的再次光临~" },
    { id: 5, Q: "长轮编辑：修改商品标题，突出'轻薄'特点。", groundtruth: "原标题：夏季新款衬衫；改写：夏季新款超轻薄透气衬衫。" },
  ],
  '结构化信息提取': [
    { id: 1, Q: "address_nest：'浙江省杭州市余杭区文一西路969号'。", groundtruth: "省：浙江省；市：杭州市；区：余杭区；街道：文一西路；门牌：969号。" },
    { id: 2, Q: "三元组抽取：'小米14搭载了骁龙8Gen3处理器'。", groundtruth: "(小米14, 搭载, 骁龙8Gen3处理器)" },
    { id: 3, Q: "商品属性NER：'海尔冰箱双开门 500L 银色'。", groundtruth: "品牌：海尔；品类：冰箱；开门方式：双开门；容积：500L；颜色：银色。" },
    { id: 4, Q: "图谱营销属性：提取'防晒霜'的核心卖点。", groundtruth: "卖点：高倍防晒、清爽不黏腻、防水防汗。" },
    { id: 5, Q: "属性清洗：'颜色：[红色/绯红]'。", groundtruth: "标准属性值：红色。" },
  ],
  '语义匹配与类目映射': [
    { id: 1, Q: "产品词识别：'耐克空军一号运动鞋'。", groundtruth: "产品词：运动鞋。" },
    { id: 2, Q: "广告-商品类目推理：'雅诗兰黛小棕瓶'属于哪个类目？", groundtruth: "类目：美妆护肤 > 面部精华。" },
    { id: 3, Q: "文案一致性：判断标题'纯棉T恤'与描述'100%涤纶'是否一致。", groundtruth: "不一致。" },
    { id: 4, Q: "类目预测：'电竞椅'。", groundtruth: "家具 > 办公家具 > 电脑椅。" },
    { id: 5, Q: "同义词判别：'移动电话' vs '手机'。", groundtruth: "同义。" },
  ]
};

const MOCK_BENCHMARK_PREVIEW_DATA: Record<string, any[]> = {
  'retail-domain': [
    { id: 1, Q: "这款 Oxygen 手机支持 5G 吗？", groundtruth: "是的，Oxygen 全系列手机均支持 5G 网络，并向下兼容 4G/3G。" },
    { id: 2, Q: "满 300 减 40 的优惠券怎么领？", groundtruth: "您可以在首页“领券中心”或商品详情页点击“领取优惠券”参与活动。" },
    { id: 3, Q: "尺码不合适可以换货吗？", groundtruth: "支持 7 天无理由退换货，请确保吊牌完整且未下水洗涤。" },
  ],
  'customer-service': [
    { id: 1, Q: "我的快递已经 3 天没动了，怎么回事？", groundtruth: "非常抱歉给您带来不便，我立即为您联系物流核实情况，并会尽快给您答复。" },
    { id: 2, Q: "我不想要了，怎么申请退款？", groundtruth: "您可以在“我的订单”中找到该笔订单，点击“申请售后”，选择“仅退款”即可。" },
    { id: 3, Q: "你们的客服态度太差了，我要投诉！", groundtruth: "非常抱歉让您有了不愉快的体验，我会记录您的反馈并提交给相关部门处理。" },
  ],
  'mmlu': [
    { id: 1, Q: "Which of the following is a primary function of the liver?", groundtruth: "Metabolism of nutrients and detoxification of harmful substances." },
    { id: 2, Q: "What is the capital of France?", groundtruth: "Paris" },
    { id: 3, Q: "In physics, what does the Heisenberg Uncertainty Principle state?", groundtruth: "It is impossible to simultaneously know the exact position and momentum of a particle." },
  ],
  'gsm8k': [
    { id: 1, Q: "If John has 5 apples and eats 2, how many does he have left?", groundtruth: "3" },
    { id: 2, Q: "A train travels 120 miles in 2 hours. What is its average speed?", groundtruth: "60 mph" },
    { id: 3, Q: "Simplify the expression: 2x + 5x - 3x.", groundtruth: "4x" },
  ],
  'human-eval': [
    { id: 1, Q: "def add(a, b):", groundtruth: "    return a + b" },
    { id: 2, Q: "def find_max(numbers):", groundtruth: "    return max(numbers)" },
    { id: 3, Q: "def is_even(n):", groundtruth: "    return n % 2 == 0" },
  ],
  'math': [
    { id: 1, Q: "Solve for x: 3x - 7 = 11.", groundtruth: "x = 6" },
    { id: 2, Q: "What is the derivative of x^2?", groundtruth: "2x" },
    { id: 3, Q: "Calculate the area of a circle with radius 5.", groundtruth: "25π" },
  ]
};

const PLAZA_MODELS = ['OxygenLLM-32B', 'GLM-5', 'DeepSeek-V3.2'];

const PLAZA_MODELS_DATA = [
  { id: 'p1', name: 'GLM-5', vendor: '智谱 AI', series: 'GLM', version: 'latest', description: 'GLM-5是由智谱AI开发的第五代大语言模型，采用混合专家架构，总参数约7450亿，每次推理激活440亿参数。GLM-5旨在实现智能能力、高级多步推理。', score: 89.2, type: 'General', tags: ['GLM', '文本生成', '代码生成', '逻辑推理', '通用模型'], updatedAt: '2026-02-12 08:00:00', views: 380 },
  { id: 'p2', name: 'OxygenVLM-32B', vendor: 'Oxygen', series: 'Oxygen', version: 'v1.0', description: 'OxygenVLM-32B 是一款面向电商场景研发的多模态视觉-语言大模型，深度适配商品理解、图文问答、同款判别、商品主体识别等核心电商任务。模型基...', score: 83.5, type: 'Domain', tags: ['Oxygen', '图像理解', '领域模型'], updatedAt: '2026-02-10 08:00:00', views: 139 },
  { id: 'p3', name: 'OxygenLLM-32B', vendor: 'Oxygen', series: 'Oxygen', version: 'v1.0', description: 'OxygenLLM-32B是在Qwen3-32B基础上，通过融合电商商品、用户及多语言数据进行持续训练与对齐，从而在通用及电商评测上均实现显著能力提升...', score: 85.4, type: 'Domain', tags: ['Oxygen', '文本生成', '领域模型'], updatedAt: '2026-01-30 08:00:00', views: 105 },
  { id: 'p4', name: 'JoyAI-LLM-Flash', vendor: 'JoyAI', series: 'JoyAI', version: 'latest', description: 'JoyAI-LLM Flash拥有30亿个激活参数和 480 亿个总参数。JoyAI-LLM Flash在20万亿个token上通过Muon优化器进行了预训练，随后在多种环境下进...', score: 81.5, type: 'General', tags: ['JoyAI', '文本生成', '通用模型'], updatedAt: '2026-02-18 08:00:00', views: 70 },
  { id: 'p5', name: 'OxygenVLM-7B', vendor: 'Oxygen', series: 'Oxygen', version: 'v1.0', description: 'OxygenVLM-7B 是一款面向电商场景研发的多模态视觉-语言大模型，深度适配商品理解、图文问答、同款判别、商品主体识别等核心电商任务。模型基...', score: 80.2, type: 'Domain', tags: ['Oxygen', '图像理解', '领域模型'], updatedAt: '2025-09-26 08:00:00', views: 36 },
  { id: 'p6', name: 'DeepSeek-V3.2', vendor: 'DeepSeek', series: 'DeepSeek', version: 'latest', description: 'DeepSeek-V3.2 是DeepSeek-V3的进阶版，在公开的推理类 Benchmark 测试中，DeepSeek-V3.2 达到了 GPT-5 的水平，仅略低于 Gemini-3.0-Pro...', score: 88.5, type: 'General', tags: ['DeepSeek', '文本生成', '通用模型'], updatedAt: '2025-12-01 08:00:00', views: 111 },
  { id: 'p7', name: 'Qwen3-VL-8B', vendor: 'Qwen', series: 'Qwen', version: 'latest', description: 'Qwen3-VL-8B 是阿里巴巴通义千问团队在多模态架构上的又一次跨越。它在仅 8B 的参数规模下，实现了以往 70B 级别模型才具备的精细化视觉理解能...', score: 84.2, type: 'General', tags: ['Qwen', '图像理解', '通用模型'], updatedAt: '2025-10-15 08:00:00', views: 75 },
  { id: 'p8', name: 'Kimi-K2', vendor: 'Kimi', series: 'Kimi', version: 'latest', description: '由月之暗面自研，擅长处理多步骤复杂任务。在自动化编程、长程逻辑规划场景中表现极佳，能够像人类助理一样自主思考并完成整套业务流程。', score: 87.8, type: 'General', tags: ['Kimi', '文本生成', '代码生成', '逻辑推理', '通用模型'], updatedAt: '2025-07-11 08:00:00', views: 65 },
  { id: 'p9', name: 'DeepSeek-R1-0528', vendor: 'DeepSeek', series: 'DeepSeek', version: 'latest', description: 'R1的重要升级版，显著降低了“幻觉”现象。在处理超长文本和复杂指令时更加稳健，内容输出更准确。', score: 88.2, type: 'General', tags: ['DeepSeek', '文本生成', '逻辑推理', '通用模型'], updatedAt: '2025-05-28 08:00:00', views: 34 },
];

const MOCK_FINETUNE_TASKS = [
  { id: 'ft-1', name: '零售意图识别微调-0320', baseModel: 'OxygenLLM-32B', dataset: 'Retail-Intent-v2', status: 'completed', duration: '2h 15m', createdAt: '2024-03-20 10:00' },
  { id: 'ft-2', name: '金融摘要生成任务', baseModel: 'OxygenLLM-32B', dataset: 'Finance-News-Summary', status: 'running', duration: '45m', createdAt: '2024-03-20 14:30' },
  { id: 'ft-3', name: '代码助手能力增强', baseModel: 'DeepSeek-V3.2', dataset: 'Python-Code-Snippets', status: 'failed', duration: '12m', createdAt: '2024-03-18 09:15' },
];

const MOCK_CFS_PATHS = [
  '/home/erp/models/Oxygen-Base-v1.0',
  '/home/erp/models/Oxygen-Chat-v2.1',
  '/home/erp/checkpoints/retail-finetune-0320',
  '/home/erp/user/lijiefeng/my-model',
  '/home/erp/exports/final-model-v3',
];

interface MyModel {
  id: string;
  name: string;
  version: string;
  baseModel: string;
  cfsPath: string;
  status: 'published' | 'training' | 'failed';
  createdAt: string;
  description: string;
  metrics?: {
    loss: number;
    accuracy: number;
  };
  trainingConfig?: {
    epochs: number;
    lr: string;
    batchSize: number;
  };
}

const MOCK_MY_MODELS: MyModel[] = [
  {
    id: 'm1',
    name: 'Oxygen-Retail-Finetune',
    version: 'v1.2',
    baseModel: 'OxygenLLM-32B',
    cfsPath: '/home/erp/checkpoints/retail-finetune-0320',
    status: 'published',
    createdAt: '2024-03-20 10:00:00',
    description: '针对零售行业客服场景微调的版本，提升了意图识别准确率。',
    metrics: { loss: 0.12, accuracy: 0.945 },
    trainingConfig: { epochs: 3, lr: '2e-5', batchSize: 128 }
  },
  {
    id: 'm2',
    name: 'Oxygen-Finance-Summary',
    version: 'v0.8',
    baseModel: 'OxygenLLM-32B',
    cfsPath: '/home/erp/checkpoints/finance-summary-0318',
    status: 'training',
    createdAt: '2024-03-18 15:30:00',
    description: '金融研报摘要微调任务，当前正在训练中。',
    trainingConfig: { epochs: 5, lr: '1e-5', batchSize: 64 }
  },
  {
    id: 'm3',
    name: 'Oxygen-General-Chat',
    version: 'v2.1',
    baseModel: 'OxygenLLM-32B',
    cfsPath: '/home/erp/models/Oxygen-Chat-v2.1',
    status: 'published',
    createdAt: '2024-03-15 09:00:00',
    description: '通用对话能力增强版本。',
    metrics: { loss: 0.08, accuracy: 0.962 },
    trainingConfig: { epochs: 3, lr: '2e-5', batchSize: 128 }
  },
  {
    id: 'm4',
    name: 'Oxygen-Code-Assistant',
    version: 'v1.0',
    baseModel: 'OxygenLLM-32B',
    cfsPath: '/home/erp/models/code-assistant-v1',
    status: 'failed',
    createdAt: '2024-03-10 14:20:00',
    description: '代码助手微调尝试，因资源不足训练中断。',
    trainingConfig: { epochs: 10, lr: '5e-6', batchSize: 32 }
  }
];

const SidebarItem = ({ icon: Icon, label, active, onClick, collapsed }: any) => (
  <button
    onClick={onClick}
    title={collapsed ? label : undefined}
    className={`w-full flex items-center transition-all duration-200 group relative ${
      collapsed ? 'justify-center px-0 py-4' : 'gap-3 px-6 py-3'
    } ${
      active 
        ? 'text-blue-600 font-semibold bg-blue-50/50' 
        : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
    }`}
  >
    {active && <div className="absolute left-0 top-0 bottom-0 w-1 bg-blue-600" />}
    <Icon size={18} className={active ? 'text-blue-600' : 'text-slate-400 group-hover:text-slate-600'} />
    {!collapsed && <span className="text-[13px] whitespace-nowrap">{label}</span>}
  </button>
);

const StatCard = ({ label, value, trend, icon: Icon }: any) => (
  <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
    <div className="flex justify-between items-start mb-4">
      <div className="p-2 bg-slate-50 rounded-lg">
        <Icon size={20} className="text-slate-600" />
      </div>
      {trend && (
        <span className={`text-xs font-medium px-2 py-1 rounded-full ${
          trend > 0 ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'
        }`}>
          {trend > 0 ? '+' : ''}{trend}%
        </span>
      )}
    </div>
    <div className="text-2xl font-bold text-slate-900">{value}</div>
    <div className="text-sm text-slate-500 mt-1">{label}</div>
  </div>
);

const ScoreCell = ({ value, highlight = false }: { value: number | string, highlight?: boolean }) => {
  const numValue = typeof value === 'number' ? value : parseFloat(value);
  if (isNaN(numValue)) return <span className="text-slate-400 px-4">--</span>;
  
  const isHigh = highlight && numValue >= 90;
  
  return (
    <div className={`relative h-full w-full flex items-center px-3 py-2 min-h-[44px] ${isHigh ? 'bg-emerald-50' : ''}`}>
      {/* 内容层 */}
      <div className="flex items-center gap-2">
        <span className={`font-mono text-[11px] font-bold ${isHigh ? 'text-emerald-700' : 'text-slate-700'}`}>{numValue.toFixed(1)}</span>
      </div>
    </div>
  );
};

const MOCK_RETAIL_CATEGORIES = ['Agentic能力与规划调度', '情绪判断与意图识别', '搜索召回与商品理解', '文案生成与改写', '结构化信息提取'];
const MOCK_RETAIL_SOURCES = ['基模自研', '广告产研', '客服产研研发'];
const MOCK_RETAIL_SUB_CATEGORIES = ['客服对话', '运营规划', '价格预测', '生成与改写', '属性抽取'];
const MOCK_RETAIL_TASKS = ['意图task planning', 'VOB分类', '商品超参提取', '广告类目提取'];

const RETAIL_HIERARCHY_DEF = [
  {
    category: 'Agentic能力与规划调度',
    subCategories: [
      { name: '客服对话', tasks: [{ name: '意图task planning' }, { name: '售后客服候选API选择' }, { name: '客服自定义新任务', status: 'pending_approval' as const }] },
      { name: '运营规划', tasks: [{ name: '双十一活动规划' }, { name: '大促预热策略' }] }
    ]
  },
  {
    category: '情绪判断与意图识别',
    subCategories: [
      { name: '意图识别', tasks: [{ name: 'VOB分类' }, { name: '用户退款意图' }] }
    ]
  },
  {
    category: '搜索召回与商品理解',
    subCategories: [
      { name: '属性抽取', tasks: [{ name: '商品超参提取' }, { name: '广告类目提取' }] }
    ]
  },
  {
    category: '文案生成与改写',
    subCategories: [
      { name: '生成与改写', tasks: [{ name: '商品卖点生成' }, { name: '营销文案改写' }] }
    ]
  },
  {
    category: '结构化信息提取',
    subCategories: [
      { name: '属性抽取', tasks: [{ name: '商品参数提取' }, { name: '地址信息识别' }] }
    ]
  }
];

const generateRetailHierarchy = (baseScore: number): RetailCategoryScore[] => {
  return RETAIL_HIERARCHY_DEF.map(cat => {
    const subCategories = cat.subCategories.map(sub => {
      const tasks = sub.tasks.map(t => ({
        name: t.name,
        score: t.status === 'pending_approval' ? 0 : Number((baseScore + (Math.random() * 10 - 5)).toFixed(1)),
        status: t.status
      }));
      const validTasks = tasks.filter(t => t.status !== 'pending_approval');
      const subScore = validTasks.length > 0 ? Number((validTasks.reduce((acc, t) => acc + t.score, 0) / validTasks.length).toFixed(1)) : 0;
      return {
        name: sub.name,
        score: subScore,
        tasks
      };
    });
    const catScore = Number((subCategories.reduce((acc, sub) => acc + sub.score, 0) / subCategories.length).toFixed(1));
    return {
      name: cat.category,
      score: catScore,
      subCategories
    };
  });
};

const MOCK_LEADERBOARD: ModelScore[] = [
  { modelName: 'GLM-5', version: 'latest', avgScore: 89.2, mMLU: 90.1, gSM8K: 88.4, humanEval: 85.2, math: 87.5, retailHierarchy: generateRetailHierarchy(85), customerServicePrivate: 84.5, updatedAt: '2024-03-15', series: 'GLM', tags: ['文本生成', '逻辑推理', '超长文本', '多模态'], category: 'general' },
  { modelName: 'DeepSeek-V3.2', version: 'latest', avgScore: 88.5, mMLU: 89.4, gSM8K: 87.2, humanEval: 84.5, math: 86.1, retailHierarchy: generateRetailHierarchy(84), customerServicePrivate: 83.2, updatedAt: '2024-03-10', series: 'DeepSeek', tags: ['文本生成', '代码生成', '数学增强'], category: 'general' },
  { modelName: 'OxygenLLM-32B', version: 'v1.0', avgScore: 85.4, mMLU: 86.1, gSM8K: 82.5, humanEval: 78.2, math: 81.4, retailHierarchy: generateRetailHierarchy(91), customerServicePrivate: 90.1, updatedAt: '2024-02-20', series: 'Oxygen', tags: ['文本生成', '零售领域'], category: 'domain' },
  { modelName: 'OxygenLLM-14B', version: 'v1.0', avgScore: 82.1, mMLU: 83.2, gSM8K: 79.1, humanEval: 74.5, math: 77.2, retailHierarchy: generateRetailHierarchy(87), customerServicePrivate: 86.5, updatedAt: '2024-02-22', series: 'Oxygen', tags: ['文本生成', '零售领域'], category: 'domain' },
  { modelName: 'Qwen3-72B', version: 'latest', avgScore: 87.8, mMLU: 88.5, gSM8K: 86.4, humanEval: 83.1, math: 85.2, retailHierarchy: generateRetailHierarchy(83), customerServicePrivate: 82.5, updatedAt: '2024-03-05', series: 'Qwen', tags: ['文本生成', '多模态', '视觉理解', '长上下文'], category: 'general' },
  { modelName: 'OxygenLLM-7B', version: 'v1.0', avgScore: 78.5, mMLU: 79.4, gSM8K: 74.2, humanEval: 69.8, math: 72.5, retailHierarchy: generateRetailHierarchy(83), customerServicePrivate: 82.1, updatedAt: '2024-02-24', series: 'Oxygen', tags: ['文本生成', '零售领域'], category: 'domain' },
  { modelName: 'OxygenVLM-32B', version: 'v1.0', avgScore: 84.2, mMLU: 85.1, gSM8K: 81.2, humanEval: 76.5, math: 80.1, retailHierarchy: generateRetailHierarchy(89), customerServicePrivate: 88.5, updatedAt: '2024-02-25', series: 'Oxygen', tags: ['图像理解', '零售领域'], category: 'domain' },
  { modelName: 'Kimi-K2', version: 'latest', avgScore: 86.5, mMLU: 87.2, gSM8K: 85.1, humanEval: 82.4, math: 84.5, retailHierarchy: generateRetailHierarchy(82), customerServicePrivate: 81.2, updatedAt: '2024-03-01', series: 'Kimi', tags: ['长文本', '逻辑推理'], category: 'general' },
  { modelName: 'OxygenLLM-1.5B', version: 'v1.0', avgScore: 72.4, mMLU: 73.1, gSM8K: 68.5, humanEval: 62.4, math: 65.2, retailHierarchy: generateRetailHierarchy(76), customerServicePrivate: 75.4, updatedAt: '2024-02-26', series: 'Oxygen', tags: ['文本生成', '端侧模型'], category: 'domain' },
  { modelName: 'JoyAI-LLM-Flash', version: 'latest', avgScore: 81.5, mMLU: 82.1, gSM8K: 80.5, humanEval: 75.2, math: 78.4, retailHierarchy: generateRetailHierarchy(78), customerServicePrivate: 76.5, updatedAt: '2024-02-15', series: 'JoyAI', tags: ['文本生成', '通用模型'], category: 'general' },
  { modelName: 'OxygenLLM-0.6B', version: 'v1.0', avgScore: 65.8, mMLU: 66.5, gSM8K: 61.2, humanEval: 55.8, math: 58.4, retailHierarchy: generateRetailHierarchy(70), customerServicePrivate: 68.5, updatedAt: '2024-02-28', series: 'Oxygen', tags: ['文本生成', '端侧模型'], category: 'domain' },
  { modelName: 'Baichuan-4', version: 'latest', avgScore: 85.2, mMLU: 86.5, gSM8K: 84.2, humanEval: 81.5, math: 83.4, retailHierarchy: generateRetailHierarchy(81), customerServicePrivate: 80.5, updatedAt: '2024-03-12', series: 'Baichuan', tags: ['文本生成', '搜索增强'], category: 'general' },
  { modelName: 'OxygenLLM-Expert-8x7B', version: 'v1.0', avgScore: 83.5, mMLU: 84.2, gSM8K: 80.1, humanEval: 75.4, math: 79.2, retailHierarchy: generateRetailHierarchy(88), customerServicePrivate: 87.2, updatedAt: '2024-03-08', series: 'Oxygen', tags: ['混合专家', '零售领域', '高效推理'], category: 'domain' },
  { modelName: 'Yi-Lightning', version: 'latest', avgScore: 87.1, mMLU: 87.8, gSM8K: 85.5, humanEval: 82.1, math: 84.2, retailHierarchy: generateRetailHierarchy(82), customerServicePrivate: 81.5, updatedAt: '2024-03-07', series: 'Yi', tags: ['文本生成', '多语言'], category: 'general' },
  { modelName: 'OxygenLLM-Finance-14B', version: 'v1.0', avgScore: 80.4, mMLU: 81.2, gSM8K: 78.5, humanEval: 72.1, math: 76.4, retailHierarchy: generateRetailHierarchy(85), customerServicePrivate: 84.2, updatedAt: '2024-03-02', series: 'Oxygen', tags: ['金融领域', '零售领域'], category: 'domain' },
  { modelName: 'InternLM-3', version: 'latest', avgScore: 84.8, mMLU: 85.5, gSM8K: 83.1, humanEval: 80.2, math: 82.5, retailHierarchy: generateRetailHierarchy(80), customerServicePrivate: 79.4, updatedAt: '2024-03-04', series: 'InternLM', tags: ['文本生成', '推理能力'], category: 'general' },
  { modelName: 'OxygenLLM-Legal-14B', version: 'v1.0', avgScore: 79.2, mMLU: 80.1, gSM8K: 77.2, humanEval: 71.5, math: 75.1, retailHierarchy: generateRetailHierarchy(84), customerServicePrivate: 83.1, updatedAt: '2024-03-06', series: 'Oxygen', tags: ['法律领域', '零售领域'], category: 'domain' },
  { modelName: 'Spark-V4', version: 'latest', avgScore: 83.2, mMLU: 84.1, gSM8K: 82.5, humanEval: 78.4, math: 80.2, retailHierarchy: generateRetailHierarchy(79), customerServicePrivate: 78.1, updatedAt: '2024-03-09', series: 'Spark', tags: ['文本生成', '语音交互'], category: 'general' },
  { modelName: 'OxygenLLM-Medical-14B', version: 'v1.0', avgScore: 81.5, mMLU: 82.4, gSM8K: 79.2, humanEval: 73.4, math: 77.5, retailHierarchy: generateRetailHierarchy(86), customerServicePrivate: 85.1, updatedAt: '2024-03-11', series: 'Oxygen', tags: ['医疗领域', '零售领域'], category: 'domain' },
  { modelName: 'MiniCPM-V2.6', version: 'latest', avgScore: 77.4, mMLU: 78.2, gSM8K: 73.1, humanEval: 68.5, math: 71.2, retailHierarchy: generateRetailHierarchy(75), customerServicePrivate: 74.2, updatedAt: '2024-03-13', series: 'MiniCPM', tags: ['端侧模型', '多模态'], category: 'general' },
];

const LeaderboardTable = ({ onShowFull }: { onShowFull?: () => void }) => {
  const [selectedCategory, setSelectedCategory] = useState<'all' | 'general' | 'domain'>('all');
  const [pinnedTooltip, setPinnedTooltip] = useState<string | null>(null);
  
  const filteredLeaderboard = MOCK_LEADERBOARD.filter(m => {
    const categoryMatch = selectedCategory === 'all' || m.category === selectedCategory;
    return categoryMatch;
  });

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm flex flex-col overflow-hidden">
      <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/50 shrink-0">
        <div className="flex items-center gap-4">
          <h3 className="font-semibold text-slate-800 flex items-center gap-2">
            <Trophy size={18} className="text-amber-500" />
            模型评测榜单
          </h3>
          <div className="flex gap-2 ml-4">
            <button 
              onClick={() => setSelectedCategory('all')}
              className={`text-[10px] font-bold px-3 py-1.5 rounded-full transition-all ${selectedCategory === 'all' ? 'bg-blue-600 text-white shadow-md shadow-blue-100' : 'bg-slate-100 text-slate-500 hover:bg-slate-200'}`}
            >
              全部
            </button>
            <button 
              onClick={() => setSelectedCategory('general')}
              className={`text-[10px] font-bold px-3 py-1.5 rounded-full transition-all ${selectedCategory === 'general' ? 'bg-blue-600 text-white shadow-md shadow-blue-100' : 'bg-slate-100 text-slate-500 hover:bg-slate-200'}`}
            >
              通用模型
            </button>
            <button 
              onClick={() => setSelectedCategory('domain')}
              className={`text-[10px] font-bold px-3 py-1.5 rounded-full transition-all ${selectedCategory === 'domain' ? 'bg-blue-600 text-white shadow-md shadow-blue-100' : 'bg-slate-100 text-slate-500 hover:bg-slate-200'}`}
            >
              领域模型
            </button>
          </div>
        </div>
        <div className="flex gap-3 items-center">
          {onShowFull && (
            <button 
              onClick={onShowFull}
              className="text-xs font-bold text-blue-600 hover:text-blue-700 flex items-center gap-1 transition-colors"
            >
              查看完整榜单
              <ArrowUpRight size={14} />
            </button>
          )}
        </div>
      </div>
      <div className="relative overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[900px]">
          <thead className="sticky top-0 z-30 shadow-sm">
            <tr className="bg-white border-b border-slate-200">
              <th rowSpan={2} className="sticky left-0 z-40 w-[36px] min-w-[36px] max-w-[36px] px-2 py-2 text-[9px] font-black uppercase tracking-wider border-r border-slate-200 text-center bg-white text-slate-400">排名</th>
              <th rowSpan={2} className="sticky left-[36px] z-40 w-[100px] min-w-[100px] max-w-[100px] px-4 py-2 text-[9px] font-black uppercase tracking-wider border-r border-slate-200 bg-white text-slate-400">模型名称</th>
              <th rowSpan={2} className="sticky left-[136px] z-40 w-[50px] min-w-[50px] max-w-[50px] px-2 py-2 text-[9px] font-black uppercase tracking-wider text-center border-r-2 border-slate-300 bg-slate-50 text-slate-600">平均分</th>
              
              <th rowSpan={2} className="px-2 py-1.5 text-[10px] font-black text-blue-600 uppercase tracking-[0.2em] text-center border-r-2 border-slate-300 bg-blue-50/30 w-[50px] min-w-[50px] max-w-[50px]">
                零售领域评测集
              </th>
              
              <th colSpan={4} className="px-4 py-1.5 text-[9px] font-black text-slate-400 uppercase tracking-widest text-center border-r-2 border-slate-300 bg-slate-50/30">
                通用评测集
              </th>
              <th rowSpan={2} className="w-[60px] px-2 py-2 text-[9px] font-black text-slate-400 uppercase tracking-wider text-center border-r border-slate-200 bg-white">
                <div className="flex flex-col items-center gap-0.5">
                  <span>客服评测</span>
                  <span className="px-1 py-0.5 bg-blue-100 text-blue-600 text-[7px] rounded font-black tracking-widest">私有</span>
                </div>
              </th>
              <th rowSpan={2} className="w-[85px] px-2 py-2 text-[9px] font-black text-slate-400 uppercase tracking-wider text-center bg-white">更新时间</th>
            </tr>
            <tr className="bg-white border-b border-slate-200">
              <th className="w-[45px] px-1 py-2 text-[8px] font-black text-slate-400 uppercase tracking-widest text-center border-r border-slate-100">MMLU</th>
              <th className="w-[45px] px-1 py-2 text-[8px] font-black text-slate-400 uppercase tracking-widest text-center border-r border-slate-100">GSM8K</th>
              <th className="w-[45px] px-1 py-2 text-[8px] font-black text-slate-400 uppercase tracking-widest text-center border-r border-slate-100">HumanEval</th>
              <th className="w-[45px] px-1 py-2 text-[8px] font-black text-slate-400 uppercase tracking-widest text-center border-r-2 border-slate-300">MATH</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filteredLeaderboard.map((item, index) => (
              <tr key={item.modelName} className="hover:bg-slate-50 transition-colors group">
                <td className="sticky left-0 z-20 w-[36px] min-w-[36px] max-w-[36px] px-2 py-1 border-r border-slate-100 text-center bg-white group-hover:bg-slate-50">
                  <div className="w-6 h-6 mx-auto rounded-md flex items-center justify-center text-[11px] font-black text-slate-500 bg-slate-50">
                    {index + 1}
                  </div>
                </td>
                <td className="sticky left-[36px] z-20 w-[100px] min-w-[100px] max-w-[100px] px-4 py-1 border-r border-slate-100 bg-white group-hover:bg-slate-50">
                  <div className="flex flex-col">
                    <div className="flex items-center gap-1.5">
                      <span className="font-bold text-slate-800 text-[12px] tracking-tight truncate">{item.modelName}</span>
                    </div>
                    <div className="flex gap-1 mt-1 flex-wrap items-center">
                      {item.tags?.slice(0, 2).map(tag => (
                        <span key={tag} className="text-[7px] text-slate-400 font-bold uppercase tracking-widest bg-slate-50 px-1 py-0.5 rounded border border-slate-100/50 truncate">{tag}</span>
                      ))}
                      {item.tags && item.tags.length > 2 && (
                        <div className="relative group/tag-more">
                          <span className="text-[7px] text-slate-400 font-bold uppercase tracking-widest bg-slate-50 px-1 py-0.5 rounded border border-slate-100/50 cursor-help hover:bg-slate-100 transition-colors">
                            ...
                          </span>
                          <div className="absolute bottom-full left-0 mb-2 hidden group-hover/tag-more:block z-[100] animate-in fade-in slide-in-from-bottom-1 duration-200">
                            <div className="bg-white p-2 rounded-xl shadow-xl border border-slate-200 flex flex-wrap gap-1.5 min-w-[140px] max-w-[200px]">
                              {item.tags.slice(2).map(tag => (
                                <span key={tag} className="text-[7px] text-slate-400 font-bold uppercase tracking-widest bg-slate-50 px-1 py-0.5 rounded border border-slate-100/50">
                                  {tag}
                                </span>
                              ))}
                            </div>
                            <div className="w-2 h-2 bg-white rotate-45 absolute -bottom-1 left-3 border-r border-b border-slate-200" />
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </td>
                <td className="sticky left-[136px] z-20 w-[50px] min-w-[50px] max-w-[50px] p-0 border-r-2 border-slate-300 bg-white">
                  <ScoreCell value={item.avgScore} />
                </td>
                
                {/* Retail Total Score */}
                <td className="relative p-0 border-r-2 border-slate-300 w-[50px] min-w-[50px] max-w-[50px]">
                  <ScoreCell value={item.retailHierarchy.reduce((acc, cat) => acc + cat.score, 0) / item.retailHierarchy.length} />
                </td>
                
                {/* 通用 Benchmark */}
                <td className="relative p-0 border-r border-slate-100">
                  <ScoreCell value={item.mMLU} />
                </td>
                <td className="relative p-0 border-r border-slate-100">
                  <ScoreCell value={item.gSM8K} />
                </td>
                <td className="relative p-0 border-r border-slate-100">
                  <ScoreCell value={item.humanEval} />
                </td>
                <td className="relative p-0 border-r-2 border-slate-300">
                  <ScoreCell value={item.math} />
                </td>
                
                {/* 客服评测集 */}
                <td className="relative p-0 border-r border-slate-100">
                  <ScoreCell value={item.customerServicePrivate} />
                </td>
                
                {/* 更新日期 */}
                <td className="px-3 py-3 text-center">
                  <span className="text-[9px] font-medium text-slate-400 tabular-nums">{item.updatedAt}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

const CreateEvaluationDropdown = ({ onNewTask }: { onNewTask: (type: 'benchmark' | 'business') => void }) => {
  const [showDropdown, setShowDropdown] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="relative" ref={dropdownRef}>
      <button 
        onClick={() => setShowDropdown(!showDropdown)}
        className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 text-sm font-medium transition-all shadow-sm"
      >
        <Plus size={18} />
        创建评测
        <ChevronDown size={14} className={`transition-transform ${showDropdown ? 'rotate-180' : ''}`} />
      </button>
      
      {showDropdown && (
        <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl border border-slate-200 shadow-xl z-50 overflow-hidden animate-in fade-in zoom-in-95 duration-200">
          <div className="p-2">
            <button 
              onClick={() => { onNewTask('benchmark'); setShowDropdown(false); }}
              className="w-full flex items-start gap-4 p-4 hover:bg-slate-50 rounded-lg transition-colors text-left group"
            >
              <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center text-blue-600 group-hover:bg-blue-600 group-hover:text-white transition-colors shrink-0">
                <Cpu size={20} />
              </div>
              <div>
                <div className="text-sm font-bold text-slate-900">通用能力评测</div>
                <div className="text-xs text-slate-500 mt-1">使用平台预置的基座模型 Benchmark 进行评测</div>
              </div>
            </button>
            
            <button 
              onClick={() => { onNewTask('business'); setShowDropdown(false); }}
              className="w-full flex items-start gap-4 p-4 hover:bg-slate-50 rounded-lg transition-colors text-left group"
            >
              <div className="w-10 h-10 bg-emerald-50 rounded-xl flex items-center justify-center text-emerald-600 group-hover:bg-emerald-600 group-hover:text-white transition-colors shrink-0">
                <Database size={20} />
              </div>
              <div>
                <div className="text-sm font-bold text-slate-900">私域数据评测</div>
                <div className="text-xs text-slate-500 mt-1">使用您上传的私有业务数据集进行针对性评测</div>
              </div>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

const EvaluationList = ({ onNewTask, onViewTask, tasks, onBack }: any) => {
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4 mb-2">
        <button onClick={onBack} className="p-2 hover:bg-white rounded-lg text-slate-400 transition-all">
          <ChevronRight size={20} className="rotate-180" />
        </button>
        <div className="flex items-center gap-2 text-sm text-slate-400">
          <span className="cursor-pointer hover:text-slate-600 transition-colors" onClick={onBack}>概览</span>
          <ChevronRight size={14} />
          <span className="text-slate-900 font-medium">全部评测任务</span>
        </div>
      </div>

      <div className="flex justify-between items-center">
        <h2 className="text-xl font-bold text-slate-900">模型评测</h2>
        <div className="flex items-center gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
            <input 
              type="text" 
              placeholder="请输入任务名称" 
              className="pl-9 pr-4 py-2 bg-white border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 w-64"
            />
          </div>
          <CreateEvaluationDropdown onNewTask={onNewTask} />
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/30 border-b border-slate-100">
                <th className="px-6 py-4 text-sm font-bold text-slate-900 whitespace-nowrap">任务名称</th>
                <th className="px-6 py-4 text-sm font-bold text-slate-900 whitespace-nowrap">描述</th>
                <th className="px-6 py-4 text-sm font-bold text-slate-900 whitespace-nowrap">最近更新时间</th>
                <th className="px-6 py-4 text-sm font-bold text-slate-900 whitespace-nowrap">评测数据量</th>
                <th className="px-6 py-4 text-sm font-bold text-slate-900 whitespace-nowrap">通过率 <span className="text-slate-400 font-normal">ⓘ</span></th>
                <th className="px-6 py-4 text-sm font-bold text-slate-900 text-right whitespace-nowrap">操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {tasks.map((task: any) => (
                <tr key={task.id} className="hover:bg-slate-50/50 transition-colors cursor-pointer group" onClick={() => onViewTask(task)}>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex flex-col gap-1">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium text-blue-600 hover:underline">{task.name}</span>
                      </div>
                      <div className="flex gap-1">
                        {task.runs?.[0]?.model && (
                          <span className="text-[9px] font-bold text-slate-400 bg-slate-50 px-1 rounded border border-slate-100">
                            {task.runs[0].model}
                          </span>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-500 whitespace-nowrap">{task.description || '-'}</td>
                  <td className="px-6 py-4 text-sm text-slate-500 whitespace-nowrap">{task.createdAt}</td>
                  <td className="px-6 py-4 text-sm text-slate-500 whitespace-nowrap">{task.runs.length > 0 ? task.runs[0].datasetSize || 5 : 0}</td>
                  <td className="px-6 py-4 text-sm text-slate-500 font-bold text-blue-600 whitespace-nowrap">{task.runs.length > 0 ? (task.runs[0].score || '80') : '-'}</td>
                  <td className="px-6 py-4 text-right whitespace-nowrap">
                    <div className="flex justify-end gap-3">
                      <button className="text-sm text-blue-600 hover:underline" onClick={(e) => { e.stopPropagation(); onViewTask(task); }}>编辑</button>
                      <button className="text-sm text-blue-600 hover:underline" onClick={(e) => { e.stopPropagation(); }}>删除</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

const RunDetailsView = ({ run, task, onBack }: any) => {
  const [filterBadCase, setFilterBadCase] = useState(false);
  const [samples, setSamples] = useState<EvalSample[]>(MOCK_SAMPLES[run.id] || []);
  const [feedbackSampleId, setFeedbackSampleId] = useState<string | null>(null);
  const [feedbackText, setFeedbackText] = useState('');
  const [showFeedbackSuccess, setShowFeedbackSuccess] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 10;

  const isRetailTask = task.dataset === 'Retail-Eval-Full';
  const isWhitelistRetailTask = task.dataset === 'Retail-Eval-Whitelist';
  const filteredSamples = filterBadCase ? samples.filter(s => s.isBadCase) : samples;
  
  // If it's a retail task, we only show samples that are marked as private (uploaded by the business)
  const displaySamples = (isRetailTask || isWhitelistRetailTask) ? filteredSamples.filter(s => s.isPrivate) : filteredSamples;

  const totalPages = Math.ceil(displaySamples.length / pageSize);
  const paginatedSamples = (isRetailTask || isWhitelistRetailTask) ? displaySamples : displaySamples.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const retailCategories = (isRetailTask || isWhitelistRetailTask) ? Object.keys(MOCK_RETAIL_DOMAIN_SAMPLES) : [];

  // Reset page when filter changes
  useEffect(() => {
    setCurrentPage(1);
  }, [filterBadCase]);

  const handleFeedbackSubmit = () => {
    // In a real app, this would be an API call
    setSamples(prev => prev.map(s => s.id === feedbackSampleId ? { ...s, feedback: feedbackText } : s));
    setShowFeedbackSuccess(true);
    setFeedbackSampleId(null);
    setFeedbackText('');
    setTimeout(() => setShowFeedbackSuccess(false), 3000);
  };

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-300">
      <div className="flex items-center gap-4 mb-2">
        <button onClick={onBack} className="p-2 hover:bg-white rounded-lg text-slate-400 transition-all">
          <ChevronRight size={20} className="rotate-180" />
        </button>
        <div className="flex items-center gap-2 text-sm text-slate-400">
          <span className="cursor-pointer hover:text-slate-600 transition-colors" onClick={onBack}>任务详情</span>
          <ChevronRight size={14} />
          <span className="text-slate-900 font-medium">评测明细: {run.name}</span>
        </div>
      </div>

      {isRetailTask && (
        <div className="bg-amber-50 border border-amber-100 p-4 rounded-xl flex items-start gap-3">
          <AlertCircle className="text-amber-500 shrink-0 mt-0.5" size={18} />
          <div className="text-xs text-amber-800 leading-relaxed">
            <span className="font-bold">数据权限受限：</span>
            当前评测集包含全局私密数据。您仅能查看每个大类下的5条预览数据，其余数据已隐藏，不支持全量明细导出。
          </div>
        </div>
      )}

      {isWhitelistRetailTask && (
        <div className="bg-emerald-50 border border-emerald-100 p-4 rounded-xl flex items-start gap-3">
          <CheckCircle2 className="text-emerald-500 shrink-0 mt-0.5" size={18} />
          <div className="text-xs text-emerald-800 leading-relaxed">
            <span className="font-bold">白名单权限已开启：</span>
            您已获得该零售评测集的完整查看权限。您可以查看所有大类的全量明细数据，并支持导出分析。
          </div>
        </div>
      )}

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-white">
          <div className="flex items-center gap-4">
            <h3 className="font-bold text-slate-900">评测明细</h3>
            <div className="flex items-center gap-2 bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-100">
              <input 
                type="checkbox" 
                id="badcase" 
                checked={filterBadCase}
                onChange={(e) => setFilterBadCase(e.target.checked)}
                className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
              />
              <label htmlFor="badcase" className="text-xs font-bold text-slate-600 cursor-pointer">仅看 Bad Case</label>
            </div>
          </div>
          <div className="flex gap-2">
            {!isRetailTask && (
              <button className="text-xs font-bold px-4 py-1.5 border border-slate-200 text-slate-600 rounded-lg hover:bg-slate-50 transition-all flex items-center gap-1.5">
                <Upload size={14} />
                导出明细
              </button>
            )}
          </div>
        </div>

        {(isRetailTask || isWhitelistRetailTask) ? (
          <div className="p-6 space-y-8">
            {retailCategories.map(category => {
              const categorySamples = isWhitelistRetailTask 
                ? MOCK_RETAIL_DOMAIN_SAMPLES[category] 
                : MOCK_RETAIL_DOMAIN_SAMPLES[category].slice(0, 5);
              return (
                <div key={category} className="space-y-4">
                  <div className="flex items-center gap-2">
                    <div className="w-1 h-4 bg-blue-600 rounded-full" />
                    <h4 className="font-bold text-slate-900">{category}</h4>
                    {isWhitelistRetailTask ? (
                      <span className="text-[10px] text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-100 font-bold">全量数据 ({categorySamples.length})</span>
                    ) : (
                      <span className="text-[10px] text-slate-400 bg-slate-50 px-1.5 py-0.5 rounded border border-slate-100">预览前 5 条</span>
                    )}
                  </div>
                  <div className="overflow-x-auto border border-slate-200 rounded-lg">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="bg-slate-50/50 border-b border-slate-200">
                          <th className="px-4 py-3 text-[12px] font-bold text-slate-900 border-r border-slate-200 last:border-r-0 whitespace-nowrap w-[20%]">Q</th>
                          <th className="px-4 py-3 text-[12px] font-bold text-slate-900 border-r border-slate-200 last:border-r-0 whitespace-nowrap w-[15%]">标准答案</th>
                          <th className="px-4 py-3 text-[12px] font-bold text-slate-900 border-r border-slate-200 last:border-r-0 whitespace-nowrap w-[15%]">模型输出</th>
                          <th className="px-4 py-3 text-[12px] font-bold text-slate-900 border-r border-slate-200 last:border-r-0 whitespace-nowrap text-center w-[8%]">评分</th>
                          <th className="px-4 py-3 text-[12px] font-bold text-slate-900 border-r border-slate-200 last:border-r-0 whitespace-nowrap w-[32%]">评测理由</th>
                          <th className="px-4 py-3 text-[12px] font-bold text-slate-900 border-r border-slate-200 last:border-r-0 whitespace-nowrap text-right w-[10%]">操作</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200">
                        {categorySamples.map((sample, idx) => (
                          <tr key={idx} className="hover:bg-slate-50/20 transition-colors">
                            <td className="px-4 py-3 text-[12px] text-slate-900 border-r border-slate-200 last:border-r-0">
                              <div className="max-w-[180px] truncate" title={sample.Q}>{sample.Q}</div>
                            </td>
                            <td className="px-4 py-3 text-[12px] text-slate-600 border-r border-slate-200 last:border-r-0">
                              <div className="max-w-[150px] truncate italic" title={sample.groundtruth}>{sample.groundtruth}</div>
                            </td>
                            <td className="px-4 py-3 text-[12px] text-slate-600 border-r border-slate-200 last:border-r-0">
                              <div className="max-w-[150px] truncate" title={sample.groundtruth}>{sample.groundtruth}</div> {/* Mocking model output as GT for now */}
                            </td>
                            <td className="px-4 py-3 text-[12px] font-bold text-emerald-600 border-r border-slate-200 last:border-r-0 text-center">
                              95
                            </td>
                            <td className="px-4 py-3 text-[12px] text-slate-500 border-r border-slate-200 last:border-r-0">
                              <div className="max-w-[350px] line-clamp-2">模型准确识别了业务意图，并给出了符合逻辑的执行步骤，回答质量极高。</div>
                            </td>
                            <td className="px-4 py-3 text-[12px] text-right border-r border-slate-200 last:border-r-0">
                              <button 
                                onClick={() => {
                                  setFeedbackSampleId(`retail-${category}-${idx}`);
                                  setFeedbackText('');
                                }}
                                className="text-blue-600 font-bold hover:underline"
                              >
                                反馈
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="flex flex-col">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50/50 border-b border-slate-100">
                    <th className="px-6 py-3 text-[11px] font-bold text-slate-400 uppercase tracking-wider w-1/4">输入</th>
                    <th className="px-6 py-3 text-[11px] font-bold text-slate-400 uppercase tracking-wider w-1/4">模型输出</th>
                    <th className="px-6 py-3 text-[11px] font-bold text-slate-400 uppercase tracking-wider w-1/4">预期输出</th>
                    <th className="px-6 py-3 text-[11px] font-bold text-slate-400 uppercase tracking-wider text-center">评分</th>
                    <th className="px-6 py-3 text-[11px] font-bold text-slate-400 uppercase tracking-wider">评测理由</th>
                    <th className="px-6 py-3 text-[11px] font-bold text-slate-400 uppercase tracking-wider text-right">操作</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {paginatedSamples.map((sample) => (
                    <tr key={sample.id} className="hover:bg-slate-50/30 transition-colors group">
                      <td className="px-6 py-4">
                        <div className="text-sm text-slate-900 line-clamp-3">{sample.input}</div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm text-slate-600 line-clamp-3">{sample.modelOutput}</div>
                        {sample.feedback && (
                          <div className="mt-2 p-2 bg-emerald-50 rounded border border-emerald-100">
                            <div className="flex items-center gap-1.5 mb-1">
                              <CheckCircle2 size={12} className="text-emerald-500" />
                              <span className="text-[10px] font-bold text-emerald-700 uppercase tracking-wider">已反馈更优答案</span>
                            </div>
                            <div className="text-xs text-emerald-600 italic">"{sample.feedback}"</div>
                          </div>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm text-slate-400 line-clamp-3 italic">{sample.expectedOutput}</div>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <span className={`text-sm font-bold ${sample.score < 0.6 ? 'text-rose-500' : 'text-emerald-600'}`}>
                          {(sample.score * 100).toFixed(0)}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-xs text-slate-500 leading-relaxed">{sample.reasoning}</div>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <button 
                          onClick={() => {
                            setFeedbackSampleId(sample.id);
                            setFeedbackText(sample.feedback || '');
                          }}
                          className={`text-xs font-bold hover:underline ${sample.feedback ? 'text-emerald-600' : 'text-blue-600'}`}
                        >
                          {sample.feedback ? '修改反馈' : '反馈'}
                        </button>
                      </td>
                    </tr>
                  ))}
                  {displaySamples.length === 0 && (
                    <tr>
                      <td colSpan={6} className="px-6 py-8 text-center bg-slate-50/50">
                        <div className="flex flex-col items-center gap-2">
                          <Database size={24} className="text-slate-300" />
                          <span className="text-xs text-slate-400 italic">暂无评测数据</span>
                        </div>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
            
            {/* Pagination Controls */}
            {totalPages > 1 && (
              <div className="px-6 py-4 border-t border-slate-100 flex items-center justify-between bg-white">
                <div className="text-xs text-slate-500">
                  显示第 {(currentPage - 1) * pageSize + 1} 到 {Math.min(currentPage * pageSize, displaySamples.length)} 条，共 {displaySamples.length} 条
                </div>
                <div className="flex items-center gap-2">
                  <button 
                    disabled={currentPage === 1}
                    onClick={() => setCurrentPage(prev => prev - 1)}
                    className="p-1.5 rounded-lg border border-slate-200 text-slate-400 hover:text-slate-600 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                  >
                    <ChevronLeft size={16} />
                  </button>
                  
                  <div className="flex items-center gap-1">
                    {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                      <button
                        key={page}
                        onClick={() => setCurrentPage(page)}
                        className={`w-8 h-8 text-xs font-bold rounded-lg transition-all ${
                          currentPage === page 
                            ? 'bg-blue-600 text-white shadow-md shadow-blue-100' 
                            : 'text-slate-600 hover:bg-slate-50'
                        }`}
                      >
                        {page}
                      </button>
                    ))}
                  </div>

                  <button 
                    disabled={currentPage === totalPages}
                    onClick={() => setCurrentPage(prev => prev + 1)}
                    className="p-1.5 rounded-lg border border-slate-200 text-slate-400 hover:text-slate-600 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                  >
                    <ChevronRight size={16} />
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>


      {feedbackSampleId && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center">
              <h3 className="font-bold text-slate-900">提供更优答案</h3>
              <button onClick={() => setFeedbackSampleId(null)} className="text-slate-400 hover:text-slate-600">
                <X size={20} />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div className="bg-blue-50 p-4 rounded-xl border border-blue-100">
                <div className="flex items-start gap-3">
                  <Activity size={18} className="text-blue-600 mt-0.5" />
                  <div className="text-xs text-blue-800 leading-relaxed">
                    您的反馈将直接同步至<span className="font-bold">基座模型平台</span>，帮助模型在下一轮迭代中学习更准确的回答。
                  </div>
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">输入内容</label>
                <div className="p-3 bg-slate-50 rounded-lg text-sm text-slate-600 border border-slate-100">
                  {(() => {
                    if (!feedbackSampleId) return '';
                    if (feedbackSampleId.startsWith('retail-')) {
                      const parts = feedbackSampleId.split('-');
                      const category = parts[1];
                      const idx = parseInt(parts[2]);
                      return MOCK_RETAIL_DOMAIN_SAMPLES[category]?.[idx]?.Q || '';
                    }
                    return samples.find(s => s.id === feedbackSampleId)?.input || '';
                  })()}
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">更优答案 (Better Answer)</label>
                <textarea 
                  value={feedbackText}
                  onChange={(e) => setFeedbackText(e.target.value)}
                  placeholder="请输入您认为更准确、更专业的回答..."
                  className="w-full h-32 p-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm transition-all resize-none"
                />
              </div>
            </div>
            <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex justify-end gap-3">
              <button 
                onClick={() => setFeedbackSampleId(null)}
                className="px-4 py-2 text-sm font-bold text-slate-600 hover:bg-slate-100 rounded-lg transition-all"
              >
                取消
              </button>
              <button 
                onClick={handleFeedbackSubmit}
                disabled={!feedbackText.trim()}
                className="px-6 py-2 bg-blue-600 text-white text-sm font-bold rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-blue-100 transition-all"
              >
                提交反馈
              </button>
            </div>
          </div>
        </div>
      )}

      {showFeedbackSuccess && (
        <div className="fixed bottom-8 left-1/2 -translate-x-1/2 z-50 animate-in slide-in-from-bottom-4 duration-300">
          <div className="bg-slate-900 text-white px-6 py-3 rounded-full shadow-2xl flex items-center gap-3 border border-slate-800">
            <CheckCircle2 size={18} className="text-emerald-400" />
            <span className="text-sm font-medium">反馈已成功同步至基座模型平台</span>
          </div>
        </div>
      )}
    </div>
  );
};

const TaskDetailView = ({ task, onBack, onNewRun, onViewRunDetails, onDeleteRun, onToggleAutoEval }: any) => {
  const [deletingRunId, setDeletingRunId] = useState<string | null>(null);
  const [showConfirmDisable, setShowConfirmDisable] = useState(false);
  const [showConfirmEnable, setShowConfirmEnable] = useState(false);
  const [runPastModels, setRunPastModels] = useState(false);
  const isAutoEvalTask = task.isAutoEvalTask;

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-300">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-4">
          <button onClick={onBack} className="p-2 hover:bg-white rounded-lg text-slate-400 transition-all">
            <ChevronRight size={20} className="rotate-180" />
          </button>
          <div className="flex items-center gap-2 text-sm text-slate-400">
            <span className="cursor-pointer hover:text-slate-600 transition-colors" onClick={onBack}>全部评测任务</span>
            <ChevronRight size={14} />
            <span className="text-slate-900 font-medium">任务详情</span>
          </div>
          {isAutoEvalTask && (
            <div className="flex items-center gap-1.5 px-2.5 py-1 bg-blue-50 text-blue-700 rounded-full border border-blue-100">
              <Zap size={12} className="fill-blue-500" />
              <span className="text-[10px] font-bold uppercase tracking-wider">自动化评测任务</span>
            </div>
          )}
        </div>
        
        {/* Global Auto-Eval Toggle - Only show if it was created as an auto-eval task */}
        {isAutoEvalTask && (
          <div className="flex items-center gap-3 bg-white px-4 py-2 rounded-xl border border-slate-200 shadow-sm">
            <div className="flex flex-col">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">自动化状态</span>
              <span className="text-xs text-slate-600">{task.autoEvalOnNewModel ? '运行中' : '已暂停'}</span>
            </div>
            <button 
              onClick={() => {
                if (task.autoEvalOnNewModel) {
                  setShowConfirmDisable(true);
                } else {
                  setRunPastModels(false);
                  setShowConfirmEnable(true);
                }
              }}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none ${task.autoEvalOnNewModel ? 'bg-blue-600' : 'bg-slate-200'}`}
            >
              <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${task.autoEvalOnNewModel ? 'translate-x-6' : 'translate-x-1'}`} />
            </button>
          </div>
        )}
      </div>

      <div className="grid grid-cols-3 gap-6">
      <div className="col-span-2 space-y-6">
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-white">
            <h3 className="font-bold text-slate-900">评测运行历史</h3>
            <div className="flex gap-2">
              <button className="text-xs font-bold px-3 py-1.5 text-blue-600 hover:bg-blue-50 rounded-lg transition-all">查看日志</button>
              {!isAutoEvalTask && (
                <button 
                  onClick={() => onNewRun(task)}
                  className="text-xs font-bold px-4 py-1.5 rounded-lg flex items-center gap-1.5 transition-all bg-blue-600 text-white hover:bg-blue-700 shadow-sm shadow-blue-100"
                >
                  <Plus size={14} />
                  新增运行
                </button>
              )}
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[800px]">
              <thead>
                <tr className="bg-slate-50/50 border-b border-slate-100">
                  <th className="px-6 py-3 text-[11px] font-bold text-slate-400 uppercase tracking-wider whitespace-nowrap">运行名称</th>
                  <th className="px-6 py-3 text-[11px] font-bold text-slate-400 uppercase tracking-wider whitespace-nowrap">被测模型</th>
                  <th className="px-6 py-3 text-[11px] font-bold text-slate-400 uppercase tracking-wider whitespace-nowrap">状态</th>
                  <th className="px-6 py-3 text-[11px] font-bold text-slate-400 uppercase tracking-wider whitespace-nowrap">创建时间</th>
                  {task.metrics.slice(0, 3).map((metric: string) => (
                    <th key={metric} className="px-6 py-3 text-[11px] font-bold text-slate-400 uppercase tracking-wider whitespace-nowrap">{metric}</th>
                  ))}
                  {task.metrics.length > 3 && (
                    <th className="px-6 py-3 text-[11px] font-bold text-slate-400 uppercase tracking-wider whitespace-nowrap">...</th>
                  )}
                  <th className="px-6 py-3 text-[11px] font-bold text-slate-400 uppercase tracking-wider whitespace-nowrap">综合评分</th>
                  <th className="px-6 py-3 text-[11px] font-bold text-slate-400 uppercase tracking-wider text-right sticky right-0 bg-slate-50 z-10 border-l border-slate-100 shadow-[-4px_0_8px_rgba(0,0,0,0.02)] whitespace-nowrap">操作</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {task.runs.map((run: any) => (
                  <tr key={run.id} className="hover:bg-slate-50 transition-colors group">
                    <td className="px-6 py-4 text-sm font-medium text-slate-900 whitespace-nowrap">{run.name}</td>
                    <td className="px-6 py-4 text-sm text-slate-600 whitespace-nowrap">{run.model}</td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        <div className={`w-1.5 h-1.5 rounded-full ${run.status === 'completed' ? 'bg-emerald-500' : 'bg-blue-500 animate-pulse'}`} />
                        <span className="text-sm text-slate-600">{run.status === 'completed' ? '完成' : '进行中'}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-xs text-slate-400 whitespace-nowrap">{run.createdAt}</td>
                    {task.metrics.slice(0, 3).map((metric: string) => (
                      <td key={metric} className="px-6 py-4 text-sm text-slate-600 whitespace-nowrap">
                        {run.metricValues?.[metric] !== undefined ? (
                          typeof run.metricValues[metric] === 'number' && run.metricValues[metric] <= 1 && metric !== 'Latency'
                            ? (run.metricValues[metric] * 100).toFixed(1) + '%' 
                            : run.metricValues[metric]
                        ) : '--'}
                      </td>
                    ))}
                    {task.metrics.length > 3 && (
                      <td className="px-6 py-4 text-sm text-slate-400 italic whitespace-nowrap">...</td>
                    )}
                    <td className="px-6 py-4 text-sm font-bold text-slate-900 whitespace-nowrap">{run.score || '--'}</td>
                    <td className="px-6 py-4 text-right sticky right-0 bg-white group-hover:bg-slate-50 transition-colors z-10 border-l border-slate-100 shadow-[-4px_0_8px_rgba(0,0,0,0.02)] whitespace-nowrap">
                      <div className="flex justify-end gap-3 text-blue-600 text-xs font-bold">
                        <button 
                          onClick={() => onViewRunDetails(run)}
                          className="hover:underline whitespace-nowrap"
                        >
                          评测明细
                        </button>
                        <button 
                          className={`whitespace-nowrap ${task.dataset === 'Retail-Eval-Full' ? 'text-slate-300 cursor-not-allowed' : 'hover:underline'}`}
                          disabled={task.dataset === 'Retail-Eval-Full'}
                          title={task.dataset === 'Retail-Eval-Full' ? '零售基准测试数据不支持下载' : '下载评测结果'}
                        >
                          下载
                        </button>
                        <button 
                          onClick={() => setDeletingRunId(run.id)}
                          className="text-rose-500 hover:underline whitespace-nowrap"
                        >
                          删除
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="space-y-4">
          <h3 className="font-bold text-slate-900">评测方法</h3>
          <div className="grid grid-cols-2 gap-4">
            {task.metrics.map((metric: string) => (
              <div key={metric} className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex flex-col gap-3">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 bg-blue-50 rounded-lg flex items-center justify-center text-blue-600">
                    <Target size={18} />
                  </div>
                  <span className="font-bold text-slate-900">{metric}</span>
                </div>
                <div className="text-[11px] text-slate-500 leading-relaxed">
                  <span className="font-bold text-slate-700">裁判员模型:</span> DeepSeek-V3.2<br/>
                  <span className="font-bold text-slate-700">Prompt:</span> 你是一个专业的问答质量评估专家。请根据下方规则评估模型回答的分数...
                </div>
              </div>
            ))}
            <button className="border-2 border-dashed border-slate-200 rounded-xl flex flex-col items-center justify-center gap-2 p-6 text-slate-400 hover:border-blue-400 hover:text-blue-500 transition-all">
              <Plus size={24} />
              <span className="text-xs font-bold">添加评测方法</span>
            </button>
          </div>
        </div>
      </div>

      <div className="space-y-6">
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
          <h3 className="font-bold text-slate-900 mb-4">配置</h3>
          <div className="space-y-4">
            <div>
              <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">创建时间</div>
              <div className="text-sm text-slate-700">{task.createdAt}</div>
            </div>
            <div>
              <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">数据集来源</div>
              <div className="text-sm text-slate-700">{task.datasetSource === 'benchmark' ? '平台预置' : '本地上传'}</div>
            </div>
            <div>
              <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">评测ID</div>
              <div className="text-sm text-slate-500 font-mono truncate">{task.id}a9ab229472474cdb9d9668ed70ec0b13</div>
            </div>
            <div>
              <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">数据集格式</div>
              <div className="text-sm text-slate-700">Q+A</div>
            </div>
          </div>
        </div>
      </div>
    </div>

    {showConfirmEnable && (
      <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm overflow-hidden animate-in zoom-in-95 duration-200">
          <div className="p-6 text-center">
            <div className="w-12 h-12 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-4">
              <Zap className="text-blue-600" size={24} />
            </div>
            <h3 className="text-lg font-bold text-slate-900 mb-2">开启自动化评测</h3>
            <p className="text-sm text-slate-500 mb-6">开启后，每当平台发布新的基座模型，系统将自动运行此评测任务。您确定要开启吗？</p>
            
            <div className="mb-6 px-1">
              <label className="flex items-center gap-2.5 cursor-pointer group justify-center">
                <input 
                  type="checkbox" 
                  checked={runPastModels}
                  onChange={e => setRunPastModels(e.target.checked)}
                  className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500 transition-all"
                />
                <span className="text-sm text-slate-600 group-hover:text-slate-900 transition-colors">
                  评测全部未测新模型
                </span>
              </label>
            </div>

            <div className="flex gap-3">
              <button 
                onClick={() => setShowConfirmEnable(false)}
                className="flex-1 px-4 py-2 bg-slate-100 text-slate-600 rounded-lg text-sm font-bold hover:bg-slate-200 transition-all"
              >
                取消
              </button>
              <button 
                onClick={() => {
                  onToggleAutoEval(task.id);
                  setShowConfirmEnable(false);
                }}
                className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-bold hover:bg-blue-700 transition-all shadow-lg shadow-blue-100"
              >
                确认开启
              </button>
            </div>
          </div>
        </div>
      </div>
    )}

    {showConfirmDisable && (
      <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm overflow-hidden animate-in zoom-in-95 duration-200">
          <div className="p-6 text-center">
            <div className="w-12 h-12 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-4">
              <AlertCircle className="text-blue-600" size={24} />
            </div>
            <h3 className="text-lg font-bold text-slate-900 mb-2">暂停自动化评测</h3>
            <p className="text-sm text-slate-500 mb-6">暂停后，新模型发布时将不再自动运行此任务。您确定要暂停吗？</p>
            <div className="flex gap-3">
              <button 
                onClick={() => setShowConfirmDisable(false)}
                className="flex-1 px-4 py-2 bg-slate-100 text-slate-600 rounded-lg text-sm font-bold hover:bg-slate-200 transition-all"
              >
                取消
              </button>
              <button 
                onClick={() => {
                  onToggleAutoEval(task.id);
                  setShowConfirmDisable(false);
                }}
                className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-bold hover:bg-blue-700 transition-all shadow-lg shadow-blue-100"
              >
                确认暂停
              </button>
            </div>
          </div>
        </div>
      </div>
    )}

    {deletingRunId && (
      <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm overflow-hidden animate-in zoom-in-95 duration-200">
          <div className="p-6 text-center">
            <div className="w-12 h-12 bg-rose-50 rounded-full flex items-center justify-center mx-auto mb-4">
              <Trash2 className="text-rose-500" size={24} />
            </div>
            <h3 className="text-lg font-bold text-slate-900 mb-2">确认删除</h3>
            <p className="text-sm text-slate-500 mb-6">确定要删除这次评测运行吗？此操作不可撤销。</p>
            <div className="flex gap-3">
              <button 
                onClick={() => setDeletingRunId(null)}
                className="flex-1 px-4 py-2 bg-slate-100 text-slate-600 rounded-lg text-sm font-bold hover:bg-slate-200 transition-all"
              >
                取消
              </button>
              <button 
                onClick={() => {
                  onDeleteRun(deletingRunId);
                  setDeletingRunId(null);
                }}
                className="flex-1 px-4 py-2 bg-rose-500 text-white rounded-lg text-sm font-bold hover:bg-rose-600 transition-all"
              >
                删除
              </button>
            </div>
          </div>
        </div>
      </div>
    )}
  </div>
  );
};

const CreateTaskModal = ({ onClose, onSave, initialType = 'benchmark', isNewRun = false, initialTask = null, preSelectedModel = null }: any) => {
  const [step, setStep] = useState(1);
  const [type] = useState<'benchmark' | 'business'>(initialType);
  
  // State for selections
  const [taskName, setTaskName] = useState(initialTask?.name || '');
  
  const [models, setModels] = useState<any[]>(() => {
    const defaultParams = {
      temperature: 1.00,
      topP: 0.50,
      maxTokens: 2048,
      repetitionPenalty: 1.1,
      isExpanded: false
    };
    const defaultModel = {
      id: Date.now(),
      source: initialType === 'benchmark' ? 'custom' : 'plaza',
      name: preSelectedModel ? preSelectedModel.name : (isNewRun && initialTask?.runs[0]?.model ? initialTask.runs[0].model : 'OxygenLLM-32B'),
      customPath: preSelectedModel ? preSelectedModel.cfsPath : '/home/erp/',
      runName: '',
      params: defaultParams
    };
    return [defaultModel];
  });

  const [showPathDropdown, setShowPathDropdown] = useState<number | null>(null);
  const [showDatasetDropdown, setShowDatasetDropdown] = useState(false);

  // Update run names and handle source transitions
  useEffect(() => {
    const date = new Date().toISOString().split('T')[0].replace(/-/g, '');
    setModels(prev => prev.map(m => {
      // Generate run name if empty or if model name changed
      const newRunName = `${date}_${m.name}`;
      
      // Handle source transitions
      let newName = m.name;
      if (m.source === 'custom' && PLAZA_MODELS.includes(m.name)) {
        newName = '';
      } else if (m.source === 'plaza' && !PLAZA_MODELS.includes(m.name)) {
        newName = PLAZA_MODELS[0];
      }

      return {
        ...m,
        name: newName,
        runName: m.runName && m.runName.includes('_') && m.runName.split('_')[1] === m.name ? m.runName : newRunName
      };
    }));
  }, [models.map(m => m.name).join(','), models.map(m => m.source).join(',')]);

  const updateModel = (id: number, updates: any) => {
    setModels(prev => prev.map(m => m.id === id ? { ...m, ...updates } : m));
  };

  const addModel = () => {
    if (models.length < 3) {
      setModels([...models, {
        id: Date.now(),
        source: 'plaza',
        name: 'OxygenLLM-32B',
        customPath: '/home/erp/',
        runName: '',
        params: {
          temperature: 1.00,
          topP: 0.50,
          maxTokens: 2048,
          repetitionPenalty: 1.1,
          isExpanded: false
        }
      }]);
    }
  };

  const removeModel = (id: number) => {
    if (models.length > 1) {
      setModels(prev => prev.filter(m => m.id !== id));
    }
  };

  const [datasetSource, setDatasetSource] = useState<'benchmark' | 'upload'>(
    initialTask?.datasetSource || (initialType === 'benchmark' ? 'benchmark' : 'upload')
  );

  const [selectedBenchmarks, setSelectedBenchmarks] = useState<string[]>(() => {
    if (isNewRun && initialTask?.datasetSource === 'benchmark') {
      return initialTask.dataset.split(', ').map((s: string) => {
        const b = BENCHMARKS.find(x => x.name === s || x.id === s.toLowerCase().replace(' ', '-'));
        return b ? b.id : s.toLowerCase().replace(' ', '-');
      });
    }
    return [];
  });
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);

  const renderDataPreviewTable = (data: any[]) => {
    if (!data || data.length === 0) return null;
    const allKeys = Object.keys(data[0]);
    // Prioritize Q, A, groundtruth
    const priority = ['Q', 'A', 'groundtruth'];
    const headers = priority.filter(k => allKeys.includes(k));
    const others = allKeys.filter(k => !priority.includes(k));
    const finalHeaders = [...headers, ...others];

    return (
      <div className="flex flex-col gap-4">
        <div className="text-[13px] text-slate-500 font-medium">
          共 {data.length} 条，预览前 {data.length} 条
        </div>
        <div className="border border-slate-200 rounded-lg overflow-hidden bg-white shadow-sm">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/50 border-b border-slate-200">
                {finalHeaders.map(header => (
                  <th key={header} className="px-5 py-3.5 text-[13px] font-bold text-slate-900 border-r border-slate-200 last:border-r-0 whitespace-nowrap">
                    {header === 'groundtruth' ? '标准答案' : header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {data.map((row, idx) => (
                <tr key={idx} className="hover:bg-slate-50/20 transition-colors">
                  {finalHeaders.map(header => (
                    <td key={header} className={`px-5 py-3.5 text-[13px] border-r border-slate-200 last:border-r-0 ${
                      header === 'Q' ? 'text-slate-900' : 'text-slate-600'
                    }`}>
                      <div className="max-w-[400px] truncate">
                        {typeof row[header] === 'object' ? JSON.stringify(row[header]) : String(row[header])}
                      </div>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  };
  const [isUploading, setIsUploading] = useState(false);
  const [addToRetailDataset, setAddToRetailDataset] = useState(false);
  const [autoEvalOnNewModel, setAutoEvalOnNewModel] = useState(false);
  const [addStatus, setAddStatus] = useState<'idle' | 'submitting' | 'pending_approval' | 'approved'>('idle');
  const [mapping, setMapping] = useState({
    category: 'Agentic能力与规划调度',
    source: '基模自研',
    subCategory: '客服对话',
    task: '售后客服候选API选择'
  });

  // Auto-generate run name
  // Removed old useEffect as it's handled in the new models state useEffect

  // Advanced parameters state
  // Moved to per-model state in models array

  const [customMetrics, setCustomMetrics] = useState<any[]>([]);
  const [isSelectingMethod, setIsSelectingMethod] = useState(false);
  const [showAddMetric, setShowAddMetric] = useState(false);
  const [newMetric, setNewMetric] = useState({ name: '', type: 'LLM-Eval', description: '' });

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setIsUploading(true);
      setAddStatus('idle');
      // Simulate upload
      setTimeout(() => {
        setUploadedFile(file);
        setIsUploading(false);
      }, 1500);
    }
  };

  const addMetric = () => {
    if (newMetric.name) {
      setCustomMetrics([...customMetrics, { ...newMetric, id: Date.now() }]);
      setNewMetric({ name: '', type: 'LLM-Eval', description: '' });
      setShowAddMetric(false);
    }
  };

  const handleStart = () => {
    const newTaskData = {
      id: isNewRun ? initialTask.id : Date.now().toString(),
      name: taskName,
      description: type === 'benchmark' ? '基座模型通用评测' : '私域业务数据评测',
      dataset: datasetSource === 'benchmark' 
        ? selectedBenchmarks.map(id => BENCHMARKS.find(b => b.id === id)?.name).join(', ')
        : (uploadedFile?.name || initialTask?.dataset || '私有数据集'),
      datasetSource,
      autoEvalOnNewModel: type === 'business' ? autoEvalOnNewModel : false,
      isAutoEvalTask: type === 'business' ? autoEvalOnNewModel : false,
      type: type === 'benchmark' ? 'benchmark' : 'business',
      metrics: datasetSource === 'benchmark' 
        ? Array.from(new Set(selectedBenchmarks.flatMap(id => BENCHMARKS.find(b => b.id === id)?.metrics || [])))
        : (customMetrics.length > 0 ? customMetrics.map(m => m.name) : (initialTask?.metrics || ['Accuracy'])),
      runs: models.map(m => ({
        id: 'r' + Math.random().toString(36).substr(2, 9),
        name: m.runName,
        model: m.name,
        status: 'completed' as const,
        score: Math.floor(Math.random() * 15) + 80, // Mock score between 80-95
        createdAt: new Date().toLocaleString(),
        params: m.params
      }))
    };
    onSave(newTaskData, isNewRun);
    onClose();
  };

  return (
    <div className="bg-white w-full h-full rounded-2xl shadow-sm overflow-hidden flex flex-col animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Header */}
      <div className="px-8 py-5 border-b border-slate-100 flex justify-between items-center bg-white shrink-0">
        <div className="flex items-center gap-4">
          <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-full transition-colors text-slate-400">
            <X size={20} />
          </button>
          <div>
            <h3 className="text-lg font-bold text-slate-900">{isNewRun ? '新增运行' : '创建评测任务'}</h3>
          </div>
        </div>
        <div className="flex items-center gap-8">
          <div className="flex items-center gap-3">
            <div className="flex flex-col items-end">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Step</span>
              <span className="text-sm font-black text-blue-600">0{step} <span className="text-slate-300">/ 03</span></span>
            </div>
            <div className="flex gap-1.5">
              <div className={`w-8 h-1 rounded-full ${step >= 1 ? 'bg-blue-600' : 'bg-slate-100'}`} />
              <div className={`w-8 h-1 rounded-full ${step >= 2 ? 'bg-blue-600' : 'bg-slate-100'}`} />
              <div className={`w-8 h-1 rounded-full ${step >= 3 ? 'bg-blue-600' : 'bg-slate-100'}`} />
            </div>
          </div>
        </div>
      </div>

        {/* Content */}
        <div className="flex-1 flex overflow-hidden">
          {/* Left Form */}
          <div className="w-[480px] border-r border-slate-100 p-8 overflow-y-auto no-scrollbar bg-white">
            {step === 1 && (
              <div className="space-y-8">
                <section>
                  <h4 className="text-sm font-bold text-slate-900 mb-1">基本信息</h4>
                  <p className="text-xs text-slate-400 mb-6">配置本次评测任务的基本信息、被测模型以及数据集</p>
                  
                  <div className="space-y-5">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-2">
                        <span className="text-rose-500 mr-1">*</span> 任务名称
                      </label>
                      <input 
                        type="text" 
                        value={taskName}
                        onChange={e => setTaskName(e.target.value)}
                        disabled={isNewRun}
                        placeholder="请输入评测任务名称" 
                        className={`w-full px-4 py-2.5 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/10 focus:border-blue-500 transition-all ${isNewRun ? 'bg-slate-100 text-slate-500 cursor-not-allowed' : 'bg-slate-50'}`} 
                      />
                    </div>

                    {models.map((model, index) => (
                      <div key={model.id} className="p-5 bg-slate-50/50 border border-slate-200 rounded-2xl space-y-5 relative group/model animate-in fade-in slide-in-from-top-2 duration-300">
                        {models.length > 1 && (
                          <button 
                            onClick={() => removeModel(model.id)}
                            className="absolute -right-2 -top-2 w-6 h-6 bg-white border border-slate-200 rounded-full flex items-center justify-center text-slate-400 hover:text-rose-500 hover:border-rose-200 shadow-sm z-10 transition-all opacity-0 group-hover/model:opacity-100"
                          >
                            <X size={12} />
                          </button>
                        )}
                        
                        <div>
                          <div className="flex justify-between items-center mb-2">
                            <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                              <span className="text-rose-500 mr-1">*</span> 被测模型 {models.length > 1 && `#${index + 1}`}
                            </label>
                            <div className="flex bg-slate-100 p-0.5 rounded-md">
                              <button 
                                onClick={() => updateModel(model.id, { source: 'plaza' })}
                                className={`px-2 py-1 text-[10px] font-bold rounded transition-all ${model.source === 'plaza' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-400'}`}
                              >
                                模型广场
                              </button>
                              <button 
                                onClick={() => updateModel(model.id, { source: 'custom' })}
                                className={`px-2 py-1 text-[10px] font-bold rounded transition-all ${model.source === 'custom' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-400'}`}
                              >
                                模型文件
                              </button>
                            </div>
                          </div>
                          <div className="space-y-3">
                            {model.source === 'plaza' ? (
                              <select 
                                value={model.name}
                                onChange={e => updateModel(model.id, { name: e.target.value })}
                                className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/10 focus:border-blue-500 transition-all appearance-none cursor-pointer"
                              >
                                {PLAZA_MODELS.map(m => <option key={m}>{m}</option>)}
                              </select>
                            ) : (
                              <div className="space-y-3">
                                <div>
                                  <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1.5">模型名称</label>
                                  <input 
                                    type="text" 
                                    value={model.name}
                                    onChange={e => updateModel(model.id, { name: e.target.value })}
                                    placeholder="请输入模型名称 (如: MyCustomModel-v1)" 
                                    className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/10 focus:border-blue-500 transition-all" 
                                  />
                                </div>
                                <div>
                                  <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1.5">模型文件</label>
                                  <div className="relative">
                                    <div className="flex items-center bg-white border border-slate-200 rounded-lg overflow-hidden focus-within:ring-2 focus-within:ring-blue-500/10 focus-within:border-blue-500 transition-all">
                                      <div className="px-3 py-2.5 bg-slate-100 border-r border-slate-200 text-slate-400 text-sm font-medium select-none">
                                        /home/erp/
                                      </div>
                                      <input 
                                        type="text" 
                                        value={model.customPath.startsWith('/home/erp/') ? model.customPath.slice(10) : model.customPath}
                                        onChange={e => {
                                          const val = e.target.value;
                                          const cleanVal = val.startsWith('/') ? val.slice(1) : val;
                                          updateModel(model.id, { customPath: '/home/erp/' + cleanVal });
                                        }}
                                        onFocus={() => setShowPathDropdown(model.id)}
                                        onBlur={() => setTimeout(() => setShowPathDropdown(null), 200)}
                                        placeholder="models/my-model-v1" 
                                        className="flex-1 px-4 py-2.5 bg-transparent text-sm focus:outline-none" 
                                      />
                                      <div className="pr-3 text-slate-300">
                                        <ChevronDown size={16} />
                                      </div>
                                    </div>

                                    {showPathDropdown === model.id && (
                                      <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-slate-200 rounded-lg shadow-xl z-50 overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200">
                                        <div className="px-3 py-2 bg-slate-50 border-b border-slate-100 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                                          最近访问目录
                                        </div>
                                        <div className="max-h-[200px] overflow-y-auto no-scrollbar">
                                          {MOCK_CFS_PATHS.map(path => (
                                            <button 
                                              key={path}
                                              onClick={() => {
                                                updateModel(model.id, { customPath: path });
                                                setShowPathDropdown(null);
                                              }}
                                              className="w-full text-left px-4 py-2.5 text-xs hover:bg-blue-50 hover:text-blue-600 text-slate-600 border-b border-slate-50 last:border-0 transition-colors flex items-center gap-2"
                                            >
                                              <Database size={12} className="text-slate-400" />
                                              {path}
                                            </button>
                                          ))}
                                        </div>
                                      </div>
                                    )}
                                  </div>
                                </div>
                              </div>
                            )}
                          </div>
                        </div>

                        <div>
                          <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-2">
                            <span className="text-rose-500 mr-1">*</span> 运行名称 {models.length > 1 && `#${index + 1}`}
                          </label>
                          <input 
                            type="text" 
                            value={model.runName}
                            onChange={e => updateModel(model.id, { runName: e.target.value })}
                            placeholder="请输入运行名称" 
                            className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/10 focus:border-blue-500 transition-all" 
                          />
                        </div>

                        {/* Model Parameters Section */}
                        <div className="mt-4 pt-4 border-t border-slate-100 space-y-4">
                          <div className="flex justify-between items-center">
                            <div className="flex items-center gap-4">
                              <div className="flex items-center gap-1.5">
                                <span className="text-[9px] text-slate-400 font-bold uppercase">温度</span>
                                <div className="px-1.5 py-0.5 bg-blue-50/50 text-blue-600 rounded text-[10px] font-mono font-bold border border-blue-100/50">
                                  {model.params.temperature.toFixed(2)}
                                </div>
                              </div>
                              <div className="flex items-center gap-1.5">
                                <span className="text-[9px] text-slate-400 font-bold uppercase">Token</span>
                                <div className="px-1.5 py-0.5 bg-blue-50/50 text-blue-600 rounded text-[10px] font-mono font-bold border border-blue-100/50">
                                  {model.params.maxTokens}
                                </div>
                              </div>
                              <div className="flex items-center gap-1.5">
                                <span className="text-[9px] text-slate-400 font-bold uppercase">多样性</span>
                                <div className="px-1.5 py-0.5 bg-blue-50/50 text-blue-600 rounded text-[10px] font-mono font-bold border border-blue-100/50">
                                  {model.params.topP.toFixed(2)}
                                </div>
                              </div>
                            </div>
                            <button 
                              onClick={() => updateModel(model.id, { params: { ...model.params, isExpanded: !model.params.isExpanded } })}
                              className={`p-1 rounded-lg transition-all ${model.params.isExpanded ? 'text-blue-600 bg-blue-50' : 'text-slate-400 hover:text-blue-600 hover:bg-blue-50'}`}
                              title="参数配置"
                            >
                              <SlidersHorizontal size={12} />
                            </button>
                          </div>

                          {/* Inline Parameter Configuration */}
                          {model.params.isExpanded && (
                            <div className="p-3 bg-white rounded-xl border border-slate-100 space-y-4 animate-in slide-in-from-top-2 duration-200">
                              <div>
                                <div className="flex justify-between mb-1">
                                  <label className="text-[9px] font-bold text-slate-500 uppercase tracking-wider">温度 (Temperature)</label>
                                  <span className="text-[10px] font-mono font-bold text-blue-600">{model.params.temperature.toFixed(2)}</span>
                                </div>
                                <input 
                                  type="range" min="0" max="2" step="0.01" 
                                  value={model.params.temperature}
                                  onChange={e => updateModel(model.id, { params: { ...model.params, temperature: parseFloat(e.target.value) } })}
                                  className="w-full h-1 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-blue-600"
                                />
                              </div>
                              <div>
                                <div className="flex justify-between mb-1">
                                  <label className="text-[9px] font-bold text-slate-500 uppercase tracking-wider">最大Token数 (Max Tokens)</label>
                                  <span className="text-[10px] font-mono font-bold text-blue-600">{model.params.maxTokens}</span>
                                </div>
                                <input 
                                  type="range" min="1" max="4096" step="1" 
                                  value={model.params.maxTokens}
                                  onChange={e => updateModel(model.id, { params: { ...model.params, maxTokens: parseInt(e.target.value) } })}
                                  className="w-full h-1 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-blue-600"
                                />
                              </div>
                              <div>
                                <div className="flex justify-between mb-1">
                                  <label className="text-[9px] font-bold text-slate-500 uppercase tracking-wider">多样性 (Top P)</label>
                                  <span className="text-[10px] font-mono font-bold text-blue-600">{model.params.topP.toFixed(2)}</span>
                                </div>
                                <input 
                                  type="range" min="0" max="1" step="0.01" 
                                  value={model.params.topP}
                                  onChange={e => updateModel(model.id, { params: { ...model.params, topP: parseFloat(e.target.value) } })}
                                  className="w-full h-1 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-blue-600"
                                />
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    ))}

                    {models.length < 3 && (
                      <button 
                        onClick={addModel}
                        className="w-full py-4 border-2 border-dashed border-slate-200 rounded-2xl text-slate-400 hover:text-blue-600 hover:border-blue-200 hover:bg-blue-50/30 transition-all flex flex-col items-center gap-2 group"
                      >
                        <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center group-hover:bg-blue-100 transition-colors">
                          <Plus size={18} />
                        </div>
                        <span className="text-xs font-bold">新增被测模型</span>
                        <span className="text-[10px] text-slate-400">至多支持选择 3 个模型进行对比评测</span>
                      </button>
                    )}
                  </div>

                  <div>
                    <div className="flex justify-between items-center mb-2">
                        <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                          <span className="text-rose-500 mr-1">*</span> 评测数据集
                        </label>
                        {!isNewRun && (
                          <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                            {type === 'benchmark' ? '平台预置' : '本地上传'}
                          </div>
                        )}
                      </div>
                      {datasetSource === 'benchmark' ? (
                        <div className="space-y-3 no-scrollbar relative">
                          <div 
                            onClick={() => !isNewRun && setShowDatasetDropdown(!showDatasetDropdown)}
                            className={`w-full px-4 py-2.5 border border-slate-200 rounded-lg text-sm flex justify-between items-center transition-all cursor-pointer ${isNewRun ? 'bg-slate-100 text-slate-500 cursor-not-allowed' : 'bg-slate-50 hover:border-blue-400'}`}
                          >
                            <span className={!selectedBenchmarks[0] ? 'text-slate-400' : 'text-slate-900'}>
                              {selectedBenchmarks[0] 
                                ? BENCHMARKS.find(b => b.id === selectedBenchmarks[0])?.name 
                                : '请选择评测数据集'}
                            </span>
                            <ChevronDown size={16} className={`text-slate-400 transition-transform ${showDatasetDropdown ? 'rotate-180' : ''}`} />
                          </div>

                          {showDatasetDropdown && !isNewRun && (
                            <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-slate-200 rounded-lg shadow-xl z-50 overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200">
                              <div className="max-h-[280px] overflow-y-auto no-scrollbar">
                                {BENCHMARKS.map(b => (
                                  <button 
                                    key={b.id}
                                    onClick={() => {
                                      setSelectedBenchmarks([b.id]);
                                      setShowDatasetDropdown(false);
                                    }}
                                    className={`w-full text-left px-4 py-3 hover:bg-blue-50 transition-colors border-b border-slate-50 last:border-0 ${selectedBenchmarks[0] === b.id ? 'bg-blue-50/50' : ''}`}
                                  >
                                    <div className={`text-sm font-bold mb-0.5 ${selectedBenchmarks[0] === b.id ? 'text-blue-600' : 'text-slate-900'}`}>
                                      {b.name}
                                    </div>
                                    <div className="text-[11px] text-slate-500 leading-relaxed">
                                      {b.desc}
                                    </div>
                                  </button>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      ) : (
                        <div className="space-y-4">
                          {isNewRun ? (
                            <div className="p-4 bg-slate-100 border border-slate-200 rounded-xl flex items-center gap-3">
                              <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center text-slate-400 shadow-sm">
                                <FileText size={20} />
                              </div>
                              <div className="flex flex-col">
                                <span className="text-xs font-bold text-slate-700 truncate max-w-[180px]">{initialTask?.dataset}</span>
                                <span className="text-[10px] text-slate-500">已锁定任务数据集</span>
                              </div>
                            </div>
                          ) : (
                            !uploadedFile ? (
                              <label className={`border-2 border-dashed rounded-xl p-5 flex flex-col items-center gap-2 text-center transition-all cursor-pointer ${isUploading ? 'border-blue-400 bg-blue-50/30' : 'border-slate-200 bg-slate-50 hover:border-blue-400 hover:bg-white'}`}>
                                <input type="file" className="hidden" onChange={handleFileUpload} accept=".jsonl,.csv" />
                                {isUploading ? (
                                  <>
                                    <div className="w-6 h-6 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
                                    <span className="text-[10px] font-bold text-blue-600">正在上传并解析数据...</span>
                                  </>
                                ) : (
                                  <>
                                    <div className="w-10 h-10 bg-white rounded-xl shadow-sm border border-slate-100 flex items-center justify-center text-slate-400">
                                      <Upload size={20} />
                                    </div>
                                    <div className="space-y-0.5">
                                      <span className="block text-[11px] font-bold text-slate-700">点击或拖拽上传私有数据集</span>
                                      <span className="block text-[9px] text-slate-400">支持 .jsonl, .csv 格式 (Max 50MB)</span>
                                    </div>
                                  </>
                                )}
                              </label>
                            ) : (
                              <div className="p-4 bg-emerald-50 border border-emerald-100 rounded-xl flex flex-col gap-3">
                                <div className="flex items-center justify-between">
                                  <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center text-emerald-500 shadow-sm">
                                      <FileText size={20} />
                                    </div>
                                    <div className="flex flex-col">
                                      <span className="text-xs font-bold text-emerald-900 truncate max-w-[180px]">{uploadedFile.name}</span>
                                      <span className="text-[10px] text-emerald-600">{(uploadedFile.size / 1024).toFixed(1)} KB · 已就绪</span>
                                    </div>
                                  </div>
                                  <button onClick={() => { setUploadedFile(null); setAddStatus('idle'); }} className="p-1.5 hover:bg-emerald-100 rounded-lg text-emerald-600 transition-colors">
                                    <Trash2 size={16} />
                                  </button>
                                </div>

                                {/* Add to Retail Dataset Option */}
                                <div className="pt-2 border-t border-emerald-100">
                                  <div className="flex items-center justify-between mb-2">
                                    <label className="flex items-center gap-2 cursor-pointer group">
                                      <input 
                                        type="checkbox" 
                                        checked={addToRetailDataset}
                                        onChange={e => setAddToRetailDataset(e.target.checked)}
                                        className="w-3.5 h-3.5 rounded border-emerald-300 text-emerald-600 focus:ring-emerald-500"
                                      />
                                      <span className="text-[11px] font-bold text-emerald-700 group-hover:text-emerald-800 transition-colors">添加到零售私域数据集</span>
                                    </label>
                                  </div>
                                  
                                  {addToRetailDataset && (
                                    <div className="mt-3 space-y-3 p-3 bg-white/50 rounded-lg border border-emerald-100 animate-in fade-in slide-in-from-top-2 duration-200">

                                      <div className="grid grid-cols-2 gap-3">
                                        <div>
                                          <label className="block text-[9px] font-bold text-slate-400 uppercase mb-1">大类</label>
                                          <input 
                                            list="retail-categories"
                                            value={mapping.category}
                                            onChange={e => setMapping({...mapping, category: e.target.value})}
                                            className="w-full px-2 py-1.5 bg-white border border-emerald-100 rounded text-[10px] focus:outline-none focus:ring-1 focus:ring-emerald-500"
                                          />
                                          <datalist id="retail-categories">
                                            {MOCK_RETAIL_CATEGORIES.map(c => <option key={c} value={c} />)}
                                          </datalist>
                                        </div>
                                        <div>
                                          <label className="block text-[9px] font-bold text-slate-400 uppercase mb-1">来源</label>
                                          <input 
                                            list="retail-sources"
                                            value={mapping.source}
                                            onChange={e => setMapping({...mapping, source: e.target.value})}
                                            className="w-full px-2 py-1.5 bg-white border border-emerald-100 rounded text-[10px] focus:outline-none focus:ring-1 focus:ring-emerald-500"
                                          />
                                          <datalist id="retail-sources">
                                            {MOCK_RETAIL_SOURCES.map(s => <option key={s} value={s} />)}
                                          </datalist>
                                        </div>
                                        <div>
                                          <label className="block text-[9px] font-bold text-slate-400 uppercase mb-1">次类</label>
                                          <input 
                                            list="retail-subcategories"
                                            value={mapping.subCategory}
                                            onChange={e => setMapping({...mapping, subCategory: e.target.value})}
                                            className="w-full px-2 py-1.5 bg-white border border-emerald-100 rounded text-[10px] focus:outline-none focus:ring-1 focus:ring-emerald-500"
                                          />
                                          <datalist id="retail-subcategories">
                                            {MOCK_RETAIL_SUB_CATEGORIES.map(s => <option key={s} value={s} />)}
                                          </datalist>
                                        </div>
                                        <div>
                                          <label className="block text-[9px] font-bold text-slate-400 uppercase mb-1">任务</label>
                                          <input 
                                            value={mapping.task}
                                            onChange={e => setMapping({...mapping, task: e.target.value})}
                                            placeholder="手动输入任务名称"
                                            className="w-full px-2 py-1.5 bg-white border border-emerald-100 rounded text-[10px] focus:outline-none focus:ring-1 focus:ring-emerald-500"
                                          />
                                        </div>
                                      </div>
                                      <button 
                                        onClick={() => {
                                          setAddStatus('submitting');
                                          setTimeout(() => setAddStatus('pending_approval'), 1500);
                                        }}
                                        disabled={addStatus !== 'idle'}
                                        className={`w-full py-1.5 text-[10px] font-bold rounded transition-colors ${
                                          addStatus === 'idle' ? 'bg-emerald-600 text-white hover:bg-emerald-700' :
                                          addStatus === 'submitting' ? 'bg-emerald-200 text-emerald-700 cursor-not-allowed' :
                                          'bg-amber-100 text-amber-700 cursor-not-allowed'
                                        }`}
                                      >
                                        {addStatus === 'idle' && '提交审批并添加至零售私域数据集'}
                                        {addStatus === 'submitting' && '提交中...'}
                                        {addStatus === 'pending_approval' && '已提交，等待数据管理员审批'}
                                      </button>
                                      
                                      {addStatus === 'pending_approval' && (
                                        <div className="flex flex-col gap-1 text-[10px] text-amber-600 font-bold animate-in fade-in slide-in-from-bottom-1 duration-200">
                                          <div className="flex items-center gap-2">
                                            <Activity size={12} />
                                            数据将由零售领域评测集团队进行审核，审核通过后将添加至评测集中。数据仅可被评测集团队查看，普通用户无法查看。
                                          </div>
                                          <div className="text-slate-500 font-normal ml-5">
                                            审批不影响您当前评测任务的创建，您可以继续点击「下一步」。
                                          </div>
                                        </div>
                                      )}
                                    </div>
                                  )}
                                </div>
                              </div>
                            )
                          )}
                        </div>
                      )}
                    </div>
                  </section>
                </div>
              )}

            {step === 2 && (
              <div className="space-y-8 animate-in fade-in slide-in-from-right-4 duration-300">
                <section>
                  <h4 className="text-sm font-bold text-slate-900 mb-1">选择评测方法类型</h4>
                  <p className="text-xs text-slate-400 mb-6">
                    {datasetSource === 'benchmark' ? '平台预置数据集使用固定的评测指标' : '为您的私有数据集配置评测方法'}
                  </p>
                  
                  {datasetSource === 'benchmark' ? (
                    <div className="space-y-4">
                      {(selectedBenchmarks.length > 0 || (isNewRun && initialTask?.dataset)) ? (
                        (isNewRun ? [initialTask?.dataset] : selectedBenchmarks).map(id => {
                          const b = BENCHMARKS.find(x => x.id === id || x.name === id);
                          if (!b) return null;
                          
                          const methods = b.methodIds.map(mid => EVAL_TYPES.find(et => et.id === mid)).filter(Boolean);
                          
                          return (
                            <div key={id} className="space-y-4">
                              <div className="flex items-center gap-2 px-1">
                                <div className="w-1 h-3 bg-blue-600 rounded-full" />
                                <span className="text-xs font-bold text-slate-900">{b.name} 评测方法</span>
                              </div>
                              
                              <div className="grid grid-cols-1 gap-3">
                                {methods.map((m: any) => (
                                  <div 
                                    key={m.id} 
                                    className="p-4 bg-white border border-blue-100 rounded-xl shadow-sm flex items-start justify-between relative overflow-hidden group"
                                  >
                                    <div className="absolute top-0 right-0 p-1.5 bg-blue-600 text-white rounded-bl-lg">
                                      <CheckCircle2 size={10} />
                                    </div>
                                    <div className="flex gap-3">
                                      <div className="w-8 h-8 bg-blue-50 rounded-lg flex items-center justify-center text-blue-600 shrink-0">
                                        <Target size={16} />
                                      </div>
                                      <div>
                                        <div className="text-xs font-bold text-slate-900">{m.name}</div>
                                        <div className="text-[10px] text-slate-500 mt-0.5 leading-relaxed">{m.description}</div>
                                        <div className="mt-2 flex flex-wrap gap-1.5">
                                          {b.metrics.slice(0, 3).map(metric => (
                                            <span key={metric} className="px-1.5 py-0.5 bg-slate-50 text-[9px] text-slate-400 rounded border border-slate-100">
                                              {metric}
                                            </span>
                                          ))}
                                        </div>
                                      </div>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </div>
                          );
                        })
                      ) : (
                        <div className="p-8 text-center bg-slate-50 rounded-xl border border-dashed border-slate-200">
                          <AlertCircle size={24} className="mx-auto text-slate-300 mb-2" />
                          <p className="text-xs text-slate-400">请先在第一步选择数据集</p>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {(!isSelectingMethod && customMetrics.length === 0 && !isNewRun) ? (
                        <div className="flex flex-col items-center justify-center py-12 px-4 text-center animate-in fade-in zoom-in-95 duration-300">
                          <h3 className="text-2xl font-bold text-slate-900 mb-4">创建评测方法</h3>
                          <p className="text-sm text-slate-500 max-w-md mb-10 leading-relaxed">
                            选择你希望进行的评测方法。目前支持基于大模型进行评测或计算规则进行评测。确认评测方法并发起运行后，不支持删除或编辑已有的评测方法。
                          </p>
                          <button 
                            onClick={() => setIsSelectingMethod(true)}
                            className="w-full py-4 bg-blue-600 text-white rounded-xl font-bold text-lg hover:bg-blue-700 transition-all flex items-center justify-center gap-2 shadow-lg shadow-blue-200"
                          >
                            <Plus size={24} />
                            添加评测方法
                          </button>
                        </div>
                      ) : isSelectingMethod ? (
                        <div className="space-y-4 animate-in slide-in-from-bottom-4 duration-300">
                          <div className="flex items-center justify-between mb-2">
                            <h5 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">选择评测方法类型</h5>
                            <button 
                              onClick={() => setIsSelectingMethod(false)}
                              className="text-[10px] text-blue-600 font-bold hover:underline"
                            >
                              返回列表
                            </button>
                          </div>
                          {EVAL_TYPES.map((type) => {
                            const isSelected = customMetrics.some((m: any) => m.name === type.name);
                            return (
                              <button
                                key={type.id}
                                onClick={() => {
                                  if (!isSelected) {
                                    setCustomMetrics([...customMetrics, { ...type, id: Date.now() }]);
                                  }
                                  setIsSelectingMethod(false);
                                }}
                                className={`w-full p-6 text-left border rounded-xl transition-all ${
                                  isSelected 
                                    ? 'border-blue-600 bg-blue-50/50 opacity-60 cursor-not-allowed' 
                                    : 'border-slate-200 bg-white hover:border-blue-400 hover:bg-slate-50'
                                }`}
                              >
                                <div className="flex justify-between items-start">
                                  <div className="text-base font-bold text-slate-900 mb-2">{type.name}</div>
                                  {isSelected && (
                                    <div className="w-5 h-5 bg-blue-600 rounded-full flex items-center justify-center text-white">
                                      <CheckCircle2 size={12} />
                                    </div>
                                  )}
                                </div>
                                <div className="text-sm text-slate-500 leading-relaxed">{type.description}</div>
                              </button>
                            );
                          })}
                        </div>
                      ) : (
                        <div className="space-y-4 animate-in fade-in duration-300">
                          <div className="space-y-3">
                            {(isNewRun ? initialTask?.metrics.map((m: string, i: number) => ({ id: i, name: m, type: 'LLM-Eval', description: '历史评测指标' })) : customMetrics).map((m: any) => (
                              <div key={m.id} className="p-4 bg-white border border-slate-200 rounded-xl shadow-sm flex items-start justify-between group">
                                <div className="flex gap-3">
                                  <div className="w-8 h-8 bg-blue-50 rounded-lg flex items-center justify-center text-blue-600 shrink-0">
                                    <Target size={16} />
                                  </div>
                                  <div>
                                    <div className="text-xs font-bold text-slate-900">{m.name}</div>
                                    <div className="text-[10px] text-slate-500 mt-0.5">{m.type} · {m.description}</div>
                                  </div>
                                </div>
                                {!isNewRun && (
                                  <button 
                                    onClick={() => setCustomMetrics(prev => prev.filter(x => x.id !== m.id))}
                                    className="p-1 text-slate-300 hover:text-rose-500 transition-all"
                                  >
                                    <Trash2 size={14} />
                                  </button>
                                )}
                              </div>
                            ))}
                          </div>
                          {!isNewRun && (
                            <button 
                              onClick={() => setIsSelectingMethod(true)}
                              className="w-full py-3 border-2 border-dashed border-slate-200 rounded-xl text-slate-400 hover:border-blue-400 hover:text-blue-500 hover:bg-blue-50/30 transition-all flex items-center justify-center gap-2 font-bold text-xs"
                            >
                              <Plus size={16} />
                              添加评测方法
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  )}
                </section>
              </div>
            )}

            {step === 3 && (
              <div className="flex flex-col items-center justify-center h-full text-center p-8 animate-in fade-in zoom-in duration-300">
                <div className="w-16 h-16 bg-emerald-50 rounded-full flex items-center justify-center text-emerald-500 mb-4">
                  <CheckCircle2 size={32} />
                </div>
                <h4 className="font-bold text-slate-900 mb-2">配置完成</h4>
                <p className="text-xs text-slate-400">所有参数已就绪，点击下方按钮开始评测任务。</p>

                <div className="mt-6 p-4 bg-slate-50 rounded-xl w-full text-left space-y-4">
                  {models.map((m, i) => (
                    <div key={m.id} className={`${i !== 0 ? 'pt-3 border-t border-slate-200' : ''} space-y-2`}>
                      <div className="flex justify-between text-[10px]">
                        <span className="text-slate-400 uppercase font-bold">运行名称 {models.length > 1 && `#${i + 1}`}</span>
                        <span className="text-slate-700 font-bold">{m.runName}</span>
                      </div>
                      <div className="flex justify-between text-[10px]">
                        <span className="text-slate-400 uppercase font-bold">被测模型 {models.length > 1 && `#${i + 1}`}</span>
                        <span className="text-slate-700 font-bold">{m.name} {m.source === 'plaza' ? '(模型广场)' : '(自定义)'}</span>
                      </div>
                      <div className="flex justify-between text-[10px]">
                        <span className="text-slate-400 uppercase font-bold">模型参数</span>
                        <span className="text-slate-700 font-bold">
                          T: {m.params.temperature.toFixed(2)} | Token: {m.params.maxTokens} | TopP: {m.params.topP.toFixed(2)}
                        </span>
                      </div>
                    </div>
                  ))}
                  <div className="pt-3 border-t border-slate-200 space-y-2">
                    <div className="flex justify-between text-[10px]">
                      <span className="text-slate-400 uppercase font-bold">数据集</span>
                      <span className="text-slate-700 font-bold">
                        {datasetSource === 'benchmark' 
                          ? (isNewRun ? initialTask?.dataset : `${selectedBenchmarks.length} 个基准集`)
                          : (isNewRun ? initialTask?.dataset : uploadedFile?.name || '已上传文件')}
                      </span>
                    </div>
                    <div className="flex justify-between text-[10px]">
                      <span className="text-slate-400 uppercase font-bold">评测方法</span>
                      <span className="text-slate-700 font-bold">
                        {datasetSource === 'benchmark'
                          ? Array.from(new Set((isNewRun ? [initialTask?.dataset] : selectedBenchmarks).flatMap(id => {
                              const b = BENCHMARKS.find(x => x.id === id || x.name === id);
                              return b ? b.methodIds.map(mid => EVAL_TYPES.find(et => et.id === mid)?.name).filter(Boolean) : [];
                            }))).join(', ') || '--'
                          : (customMetrics.length > 0 
                              ? customMetrics.map(m => m.name).join(', ') 
                              : (initialTask?.metrics?.join(', ') || '--'))}
                      </span>
                    </div>
                  </div>
                </div>

                {type === 'business' && (
                  <div className="mt-6 w-full animate-in fade-in slide-in-from-top-2 duration-300">
                    <label className="flex items-start gap-3 p-4 bg-blue-50/50 border border-blue-100 rounded-xl cursor-pointer group hover:bg-blue-50 transition-all">
                      <div className="mt-0.5">
                        <input 
                          type="checkbox" 
                          checked={autoEvalOnNewModel}
                          onChange={e => setAutoEvalOnNewModel(e.target.checked)}
                          className="w-4 h-4 rounded border-blue-300 text-blue-600 focus:ring-blue-500"
                        />
                      </div>
                      <div className="text-left">
                        <div className="text-sm font-bold text-blue-900 group-hover:text-blue-700 transition-colors">新模型发布自动评测</div>
                        <div className="text-[10px] text-blue-600/70 mt-1.5 leading-relaxed space-y-1">
                          <p>• 开启自动评测功能后，该任务相关配置将被锁定，不再支持新增运行或修改评测方法</p>
                          <p>• 当平台发布新的基座模型时，系统将自动使用当前配置运行评测任务</p>
                          <p>• 评测完成后将通过京me实时推送结果通知</p>
                        </div>
                      </div>
                    </label>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Right Preview */}
          <div className="flex-1 bg-slate-50/50 flex flex-col p-8 relative overflow-hidden">
            <div className="absolute inset-0 opacity-[0.03] pointer-events-none overflow-hidden select-none" style={{ backgroundImage: 'radial-gradient(#000 1px, transparent 0)', backgroundSize: '24px 24px' }} />
            
            {(datasetSource === 'upload' ? (uploadedFile || (isNewRun && initialTask?.datasetSource === 'upload')) : selectedBenchmarks.length > 0) ? (
              <div className="z-10 w-full h-full flex flex-col animate-in fade-in slide-in-from-right-4 duration-500">
                <div className="flex items-center justify-between mb-6">
                  <h4 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                    <FileText size={18} className="text-blue-600" />
                    数据预览
                  </h4>
                  <span className="text-[10px] font-bold text-slate-400 bg-white px-2 py-1 rounded border border-slate-100 uppercase tracking-wider">
                    {datasetSource === 'upload' ? '私有数据集' : '基准测试集'}
                  </span>
                </div>

                <div className="flex-1 bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col p-6">
                  {datasetSource === 'upload' ? (
                    <div className="flex-1 overflow-auto no-scrollbar">
                      {renderDataPreviewTable(MOCK_PREVIEW_DATA)}
                    </div>
                  ) : (
                    <div className="flex-1 overflow-auto no-scrollbar">
                      {selectedBenchmarks.map(id => {
                        const b = BENCHMARKS.find(x => x.id === id);
                        
                        if (id === 'retail-domain') {
                          return Object.entries(MOCK_RETAIL_DOMAIN_SAMPLES).map(([category, samples]) => (
                            <div key={`${id}-${category}`} className="mb-8 last:mb-0">
                              <div className="flex items-center gap-2 mb-4">
                                <div className="w-1.5 h-1.5 rounded-full bg-blue-500" />
                                <span className="text-[13px] font-bold text-slate-700">{category} 样本</span>
                              </div>
                              {renderDataPreviewTable(samples)}
                            </div>
                          ));
                        }

                        const samples = MOCK_BENCHMARK_PREVIEW_DATA[id] || MOCK_PREVIEW_DATA;
                        return (
                          <div key={id} className="mb-8 last:mb-0">
                            <div className="flex items-center gap-2 mb-4">
                              <div className="w-1.5 h-1.5 rounded-full bg-blue-500" />
                              <span className="text-[13px] font-bold text-slate-700">{b?.name} 样本</span>
                            </div>
                            {renderDataPreviewTable(samples)}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center text-center max-w-sm z-10">
                <div className="w-20 h-20 bg-white rounded-2xl shadow-sm border border-slate-100 flex items-center justify-center text-slate-200 mb-6">
                  {step === 1 ? <Database size={40} /> : step === 2 ? <Target size={40} /> : <Zap size={40} />}
                </div>
                <h4 className="text-base font-bold text-slate-900 mb-2">
                  数据预览区域
                </h4>
                <p className="text-sm text-slate-400 leading-relaxed">
                  选择/上传数据文件后，会在此处预览。您可以检查数据格式是否符合评测要求。
                </p>
              </div>
            )}

            {/* Visual Decoration */}
            <div className="absolute bottom-[-10%] right-[-10%] w-64 h-64 bg-blue-500/5 rounded-full blur-3xl" />
            <div className="absolute top-[-10%] left-[-10%] w-64 h-64 bg-indigo-500/5 rounded-full blur-3xl" />
          </div>
        </div>

        {/* Footer */}
        <div className="px-8 py-5 border-t border-slate-100 bg-white flex justify-start items-center gap-3 shrink-0">
          <button 
            onClick={() => step < 3 ? setStep(s => s + 1) : handleStart()}
            disabled={
              step === 1 && (
                (!isNewRun && (datasetSource === 'benchmark' ? selectedBenchmarks.length === 0 : !uploadedFile)) ||
                models.some(m => !m.name.trim() || !m.runName.trim()) ||
                !taskName.trim()
              )
            }
            className={`px-10 py-2.5 bg-blue-600 text-white rounded-lg text-sm font-bold shadow-lg shadow-blue-200 transition-all flex items-center gap-2 ${
              (step === 1 && (
                (!isNewRun && (datasetSource === 'benchmark' ? selectedBenchmarks.length === 0 : !uploadedFile)) ||
                models.some(m => !m.name.trim() || !m.runName.trim()) ||
                !taskName.trim()
              )) ? 'opacity-50 cursor-not-allowed' : 'hover:bg-blue-700'
            }`}
          >
            {step === 3 ? '开始评测' : '下一步'}
            <ChevronRight size={16} />
          </button>

          {step > 1 && (
            <button 
              onClick={() => setStep(s => Math.max(1, s - 1))}
              className="px-6 py-2.5 rounded-lg text-sm font-bold text-slate-600 hover:bg-slate-50 transition-all flex items-center gap-2"
            >
              上一步
            </button>
          )}

          <button 
            onClick={onClose}
            className="px-6 py-2.5 rounded-lg text-sm font-bold text-slate-400 hover:text-slate-600 hover:bg-slate-50 transition-all"
          >
            取消
          </button>
        </div>
      </div>
    );
  };

const FullLeaderboardView = ({ onBack }: { onBack: () => void }) => {
  const [selectedCategory, setSelectedCategory] = useState<'all' | 'general' | 'domain'>('all');
  
  const filteredLeaderboard = MOCK_LEADERBOARD.filter(m => {
    const categoryMatch = selectedCategory === 'all' || m.category === selectedCategory;
    return categoryMatch;
  });

  return (
    <div className="flex flex-col h-full gap-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex items-center gap-4">
        <button onClick={onBack} className="p-2 hover:bg-white rounded-lg text-slate-400 transition-all">
          <ChevronRight size={20} className="rotate-180" />
        </button>
        <div className="flex items-center gap-2 text-sm text-slate-400">
          <span className="cursor-pointer hover:text-slate-600 transition-colors" onClick={onBack}>模型评测</span>
          <ChevronRight size={14} />
          <span className="text-slate-900 font-medium">完整榜单</span>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm flex flex-col flex-1">
        <div className="px-8 py-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/30 shrink-0">
          <div className="flex items-center gap-6">
            <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <Trophy size={22} className="text-amber-500" />
              模型评测完整榜单
            </h3>
            <div className="flex gap-2">
              {['all', 'general', 'domain'].map((cat) => (
                <button 
                  key={cat}
                  onClick={() => setSelectedCategory(cat as any)}
                  className={`text-xs font-bold px-4 py-2 rounded-full transition-all ${selectedCategory === cat ? 'bg-blue-600 text-white shadow-lg shadow-blue-100' : 'bg-white border border-slate-200 text-slate-500 hover:bg-slate-50'}`}
                >
                  {cat === 'all' ? '全部' : cat === 'general' ? '通用模型' : '领域模型'}
                </button>
              ))}
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-emerald-500" />
              <span className="text-xs font-bold text-emerald-700 uppercase tracking-wider">卓越 (≥90.0)</span>
            </div>
          </div>
        </div>

        <div className="overflow-auto flex-1 relative">
          <table className="w-full text-left border-collapse min-w-[1200px]">
            <thead className="sticky top-0 z-30 shadow-sm">
              <tr className="bg-white border-b border-slate-200">
                <th rowSpan={2} className="sticky left-0 z-40 w-[50px] px-4 py-4 text-[11px] font-black uppercase tracking-wider border-r border-slate-200 text-center bg-white text-slate-400">排名</th>
                <th rowSpan={2} className="sticky left-[50px] z-40 w-[180px] px-6 py-4 text-[11px] font-black uppercase tracking-wider border-r border-slate-200 bg-white text-slate-400">模型名称</th>
                <th rowSpan={2} className="sticky left-[230px] z-40 w-[80px] px-4 py-4 text-[11px] font-black uppercase tracking-wider text-center border-r-2 border-slate-300 bg-slate-50 text-slate-600">平均分</th>
                
                <th colSpan={5} className="px-6 py-3 text-[11px] font-black text-blue-600 uppercase tracking-[0.2em] text-center border-r-2 border-slate-300 bg-blue-50/30">
                  零售领域评测集
                </th>
                
                <th colSpan={4} className="px-6 py-3 text-[11px] font-black text-slate-400 uppercase tracking-widest text-center border-r-2 border-slate-300 bg-slate-50/30">
                  通用评测集
                </th>
                <th rowSpan={2} className="w-[100px] px-4 py-4 text-[11px] font-black text-slate-400 uppercase tracking-wider text-center border-r border-slate-200 bg-white">
                  客服评测 (私有)
                </th>
                <th rowSpan={2} className="w-[120px] px-4 py-4 text-[11px] font-black text-slate-400 uppercase tracking-wider text-center bg-white">更新时间</th>
              </tr>
              <tr className="bg-white border-b border-slate-200">
                {RETAIL_HIERARCHY_DEF.map(cat => (
                  <th key={cat.category} className="px-2 py-3 text-[9px] font-black text-blue-500 uppercase tracking-wider text-center border-r border-blue-50/50 bg-blue-50/10 min-w-[100px]">
                    {cat.category}
                  </th>
                ))}
                <th className="px-2 py-3 text-[9px] font-black text-slate-400 uppercase tracking-widest text-center border-r border-slate-100">MMLU</th>
                <th className="px-2 py-3 text-[9px] font-black text-slate-400 uppercase tracking-widest text-center border-r border-slate-100">GSM8K</th>
                <th className="px-2 py-3 text-[9px] font-black text-slate-400 uppercase tracking-widest text-center border-r border-slate-100">HumanEval</th>
                <th className="px-2 py-3 text-[9px] font-black text-slate-400 uppercase tracking-widest text-center border-r-2 border-slate-300">MATH</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredLeaderboard.map((item, index) => (
                <tr key={item.modelName} className="hover:bg-slate-50 transition-colors group">
                  <td className="sticky left-0 z-20 px-4 py-4 border-r border-slate-100 text-center bg-white group-hover:bg-slate-50">
                    <div className="w-8 h-8 mx-auto rounded-lg flex items-center justify-center text-sm font-black text-slate-500 bg-slate-50">
                      {index + 1}
                    </div>
                  </td>
                  <td className="sticky left-[50px] z-20 px-6 py-4 border-r border-slate-100 bg-white group-hover:bg-slate-50">
                    <div className="flex flex-col">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-800 text-sm tracking-tight">{item.modelName}</span>
                        {item.isOfficial && <CheckCircle2 size={14} className="text-blue-500" />}
                      </div>
                      <div className="flex gap-1.5 mt-1.5 flex-wrap">
                        {item.tags?.map(tag => (
                          <span key={tag} className="text-[9px] text-slate-400 font-bold uppercase tracking-widest bg-slate-50 px-2 py-0.5 rounded border border-slate-100/50">{tag}</span>
                        ))}
                      </div>
                    </div>
                  </td>
                  <td className="sticky left-[230px] z-20 p-0 border-r-2 border-slate-300 bg-slate-50 group-hover:bg-slate-100">
                    <ScoreCell value={item.avgScore} highlight />
                  </td>
                  
                  {/* Retail Categories */}
                  {item.retailHierarchy.map((cat, idx) => (
                    <td key={idx} className="p-0 border-r border-blue-50/50 bg-blue-50/5 group-hover:bg-blue-50/10">
                      <ScoreCell value={cat.score} highlight />
                    </td>
                  ))}
                  
                  {/* General Benchmarks */}
                  <td className="p-0 border-r border-slate-100">
                    <ScoreCell value={item.mMLU} highlight />
                  </td>
                  <td className="p-0 border-r border-slate-100">
                    <ScoreCell value={item.gSM8K} highlight />
                  </td>
                  <td className="p-0 border-r border-slate-100">
                    <ScoreCell value={item.humanEval} highlight />
                  </td>
                  <td className="p-0 border-r-2 border-slate-300">
                    <ScoreCell value={item.math} highlight />
                  </td>
                  
                  {/* Customer Service */}
                  <td className="p-0 border-r border-slate-100">
                    <ScoreCell value={item.customerServicePrivate} highlight />
                  </td>
                  
                  {/* Update Date */}
                  <td className="px-6 py-4 text-center">
                    <span className="text-xs font-medium text-slate-400 tabular-nums">{item.updatedAt}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};


// --- Main App ---

export default function App() {
  const [currentView, setCurrentView] = useState<View>('dashboard');
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [modalType, setModalType] = useState<'benchmark' | 'business'>('benchmark');
  const [selectedTask, setSelectedTask] = useState<EvalTask | null>(null);
  const [selectedRun, setSelectedRun] = useState<EvalRun | null>(null);
  const [isNewRun, setIsNewRun] = useState(false);
  const [tasks, setTasks] = useState<EvalTask[]>(MOCK_TASKS);
  const [preSelectedModel, setPreSelectedModel] = useState<any>(null);
  const [myModelsSearch, setMyModelsSearch] = useState('');

  const handleToggleAutoEval = (taskId: string) => {
    setTasks(prevTasks => prevTasks.map(task => {
      if (task.id === taskId) {
        return {
          ...task,
          autoEvalOnNewModel: !task.autoEvalOnNewModel
        };
      }
      return task;
    }));
    
    if (selectedTask && selectedTask.id === taskId) {
      setSelectedTask(prev => {
        if (!prev) return null;
        return {
          ...prev,
          autoEvalOnNewModel: !prev.autoEvalOnNewModel
        };
      });
    }
  };

  const handleDeleteRun = (taskId: string, runId: string) => {
    setTasks(prevTasks => prevTasks.map(task => {
      if (task.id === taskId) {
        return {
          ...task,
          runs: task.runs.filter(run => run.id !== runId)
        };
      }
      return task;
    }));
    
    if (selectedTask && selectedTask.id === taskId) {
      setSelectedTask(prev => {
        if (!prev) return null;
        return {
          ...prev,
          runs: prev.runs.filter(run => run.id !== runId)
        };
      });
    }
  };

  useEffect(() => {
    if (currentView === 'dashboard' || currentView === 'evaluation' || currentView === 'create-task' || currentView === 'full-leaderboard') {
      setIsSidebarCollapsed(true);
    } else {
      setIsSidebarCollapsed(false);
    }
  }, [currentView]);

  const [isPublishModalOpen, setIsPublishModalOpen] = useState(false);
  const [publishModel, setPublishModel] = useState<any>(null);
  const [publishForm, setPublishForm] = useState({
    name: '',
    description: '',
    owner: '',
    evalRunId: ''
  });
  const [showPublishSuccess, setShowPublishSuccess] = useState(false);

  const handleOpenPublishModal = (model: any) => {
    setPublishModel(model);
    setPublishForm({
      name: model.name,
      description: model.description,
      owner: 'lijiefeng13',
      evalRunId: ''
    });
    setIsPublishModalOpen(true);
  };

  const handlePublishSubmit = () => {
    setIsPublishModalOpen(false);
    setShowPublishSuccess(true);
    setTimeout(() => setShowPublishSuccess(false), 3000);
  };

  const filteredMyModels = MOCK_MY_MODELS.filter(m => 
    m.name.toLowerCase().includes(myModelsSearch.toLowerCase()) ||
    m.description.toLowerCase().includes(myModelsSearch.toLowerCase())
  );

  const openModal = (type: 'benchmark' | 'business', isNew: boolean = false, task: EvalTask | null = null, model: any = null) => {
    setModalType(type);
    setIsNewRun(isNew);
    setSelectedTask(task);
    setPreSelectedModel(model);
    setCurrentView('create-task');
  };

  const handleViewTask = (task: EvalTask) => {
    setSelectedTask(task);
    setSelectedRun(null);
    setCurrentView('evaluation');
  };

  const handleSaveTask = (data: any, isNewRun: boolean) => {
    if (isNewRun) {
      // Add a new run to an existing task
      setTasks(prev => prev.map(task => {
        if (task.id === data.id) {
          return {
            ...task,
            autoEvalOnNewModel: data.autoEvalOnNewModel,
            runs: [...data.runs, ...task.runs]
          };
        }
        return task;
      }));
      // Update selectedTask if we are viewing it
      if (selectedTask && selectedTask.id === data.id) {
        setSelectedTask(prev => prev ? {
          ...prev,
          autoEvalOnNewModel: data.autoEvalOnNewModel,
          runs: [...data.runs, ...prev.runs]
        } : null);
      }
    } else {
      // Create a completely new task
      const newTask: EvalTask = {
        id: data.id,
        name: data.name,
        description: data.description,
        dataset: data.dataset,
        datasetSource: data.datasetSource,
        type: data.type,
        metrics: data.metrics,
        autoEvalOnNewModel: data.autoEvalOnNewModel,
        isAutoEvalTask: data.isAutoEvalTask,
        runs: data.runs,
        createdAt: new Date().toLocaleString()
      };
      setTasks(prev => [newTask, ...prev]);
    }
    
    // For demo purposes, if it's a new task, navigate to it
    if (!isNewRun) {
      const newTask: EvalTask = {
        id: data.id,
        name: data.name,
        description: data.description,
        dataset: data.dataset,
        datasetSource: data.datasetSource,
        type: data.type,
        metrics: data.metrics,
        autoEvalOnNewModel: data.autoEvalOnNewModel,
        isAutoEvalTask: data.isAutoEvalTask,
        runs: data.runs,
        createdAt: new Date().toLocaleString()
      };
      handleViewTask(newTask);
    }
  };

  return (
    <div className="flex flex-col h-screen bg-slate-50 font-sans text-slate-900 overflow-hidden">
      {/* Top Header */}
      <header className="h-14 bg-white border-b border-slate-200 px-6 flex items-center justify-between sticky top-0 z-20 shadow-sm shrink-0">
        <div className="flex items-center gap-4">
          <img 
            src="https://aistudio.google.com/_/upload/968f2910-016d-419a-89fd-b6dd40b42760/attachment/1774184032.775749000/blobstore/prod/makersuite/spanner_managed/global::000054e2ea70026d:0000015f:2:000054e2ea70026d:0000000000000001::c318804808d058e4:000001f1d6b018bc:00064d9c6906832f" 
            alt="Oxygen Model Logo" 
            className="h-11 w-auto object-contain"
            referrerPolicy="no-referrer"
          />
        </div>
        <div className="flex items-center gap-4">
          <a 
            href="#" 
            target="_blank" 
            rel="noopener noreferrer"
            className="flex items-center gap-2 px-3 py-1.5 text-slate-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all text-sm font-medium group"
          >
            <HelpCircle size={18} className="group-hover:scale-110 transition-transform" />
            <span>帮助文档</span>
          </a>
          <div className="h-4 w-px bg-slate-200 mx-1" />
          <div className="flex items-center gap-3 cursor-pointer hover:bg-slate-50 px-3 py-1.5 rounded-lg transition-all border border-transparent hover:border-slate-100">
            <div className="w-7 h-7 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white font-bold text-[10px] shadow-md shadow-blue-100">L</div>
            <div className="flex flex-col">
              <span className="text-xs font-semibold text-slate-800 leading-none">lijiefeng13</span>
            </div>
            <ChevronDown size={12} className="text-slate-400 ml-1" />
          </div>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar */}
        <aside className={`${isSidebarCollapsed ? 'w-16' : 'w-56'} bg-white border-r border-slate-200 flex flex-col shrink-0 shadow-sm transition-all duration-300 relative group`}>
          <button 
            onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
            className="absolute -right-3 top-6 w-6 h-6 bg-white border border-slate-200 rounded-full flex items-center justify-center text-slate-400 hover:text-blue-600 hover:border-blue-200 shadow-sm z-10 transition-all opacity-0 group-hover:opacity-100"
          >
            {isSidebarCollapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
          </button>
          <nav className="flex-1 overflow-y-auto py-4">
            <SidebarItem 
              icon={LayoutGrid} 
              label="模型广场" 
              active={currentView === 'plaza'} 
              collapsed={isSidebarCollapsed}
              onClick={() => { setCurrentView('plaza'); setSelectedTask(null); }} 
            />
            <SidebarItem 
              icon={MessageSquare} 
              label="模型体验" 
              active={currentView === 'experience'} 
              collapsed={isSidebarCollapsed}
              onClick={() => { setCurrentView('experience'); setSelectedTask(null); }} 
            />
            <SidebarItem 
              icon={Target} 
              label="模型评测" 
              active={currentView === 'dashboard' || currentView === 'evaluation' || currentView === 'create-task' || currentView === 'full-leaderboard'} 
              collapsed={isSidebarCollapsed}
              onClick={() => { setCurrentView('dashboard'); setSelectedTask(null); }} 
            />
            <SidebarItem 
              icon={Zap} 
              label="模型训练" 
              active={currentView === 'finetuning'} 
              collapsed={isSidebarCollapsed}
              onClick={() => setCurrentView('finetuning')} 
            />
            <SidebarItem 
              icon={Box} 
              label="我的模型" 
              active={currentView === 'my-models'} 
              collapsed={isSidebarCollapsed}
              onClick={() => setCurrentView('my-models')} 
            />
            
            <SidebarItem 
              icon={Key} 
              label="API Key" 
              active={currentView === 'api-key'} 
              collapsed={isSidebarCollapsed}
              onClick={() => setCurrentView('api-key')} 
            />
            <SidebarItem 
              icon={Activity} 
              label="模型监控" 
              active={currentView === 'monitoring'} 
              collapsed={isSidebarCollapsed}
              onClick={() => setCurrentView('monitoring')} 
            />
          </nav>
        </aside>

        {/* Main Content */}
        <main className="flex-1 overflow-y-auto flex flex-col">
          <div className="p-8 max-w-[1600px] w-full mx-auto flex-1 flex flex-col gap-8">
          {currentView === 'create-task' && (
            <CreateTaskModal 
              onClose={() => {
                if (isNewRun && selectedTask) {
                  setCurrentView('evaluation');
                } else {
                  setCurrentView('dashboard');
                }
                setPreSelectedModel(null);
              }} 
              onSave={(newTask: any, isNew: boolean) => {
                handleSaveTask(newTask, isNew);
                if (isNew) {
                  setCurrentView('evaluation');
                }
              }}
              initialType={modalType} 
              isNewRun={isNewRun}
              initialTask={selectedTask}
              preSelectedModel={preSelectedModel}
            />
          )}

          {currentView === 'dashboard' && (
            <div className="flex flex-col gap-8">
              <div className="flex justify-between items-center shrink-0">
                <div>
                  <h2 className="text-xl font-bold text-slate-900">模型评测</h2>
                  <p className="text-sm text-slate-500 mt-1">量化评测模型能力，管理评测任务与结果</p>
                </div>
                <CreateEvaluationDropdown onNewTask={(type: 'benchmark' | 'business') => openModal(type)} />
              </div>

              <div className="flex gap-8 items-start">
                {/* Left Section: Leaderboard - Takes remaining space */}
                <div className="flex-1 min-w-0">
                  <LeaderboardTable onShowFull={() => setCurrentView('full-leaderboard')} />
                </div>

                {/* Right Section: Recent Tasks - Truly Floating Fixed Sidebar */}
                <div className="w-[340px] flex-none relative">
                  <div className="fixed top-[172px] w-[340px] bg-white rounded-2xl border border-slate-200 p-4 shadow-2xl flex flex-col z-40 animate-in fade-in slide-in-from-right-4 duration-500 right-8 2xl:right-[calc((100vw-1600px)/2+32px)]">
                    <div className="flex justify-between items-center mb-4 shrink-0">
                      <div className="flex items-center gap-2">
                        <History size={16} className="text-blue-600" />
                        <h3 className="font-bold text-slate-900 text-sm">最近评测任务</h3>
                      </div>
                      <button 
                        onClick={() => setCurrentView('evaluation')}
                        className="text-[11px] text-blue-600 font-bold flex items-center gap-1 hover:underline"
                      >
                        查看全部 <ArrowUpRight size={10} />
                      </button>
                    </div>
                    <div className="space-y-2 overflow-hidden">
                      {[...tasks].sort((a, b) => {
                        const timeA = new Date(a.runs[0]?.createdAt || a.createdAt).getTime();
                        const timeB = new Date(b.runs[0]?.createdAt || b.createdAt).getTime();
                        return timeB - timeA;
                      }).slice(0, 7).map(task => {
                        const latestRun = task.runs[0];
                        return (
                          <div 
                            key={task.id} 
                            onClick={() => handleViewTask(task)}
                            className="flex items-center justify-between p-3 rounded-xl border border-slate-50 hover:bg-slate-50 transition-all group cursor-pointer hover:border-blue-100 hover:shadow-sm"
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${task.type === 'benchmark' ? 'bg-indigo-50 text-indigo-600' : 'bg-emerald-50 text-emerald-600'}`}>
                                {task.type === 'benchmark' ? <Cpu size={16} /> : <Database size={16} />}
                              </div>
                              <div className="min-w-0">
                                <div className="text-[13px] font-bold text-slate-900 group-hover:text-blue-600 transition-colors truncate leading-tight">{task.name}</div>
                                <div className="text-[9px] text-slate-400 mt-0.5 truncate">{latestRun.createdAt} · {latestRun.model}</div>
                              </div>
                            </div>
                            <div className="text-right shrink-0 ml-2">
                              <div className="text-sm font-bold text-slate-900 leading-tight">{latestRun.score || '进行中'}</div>
                              <div className={`text-[8px] font-bold tracking-wider uppercase mt-0.5 px-1.5 py-0.5 rounded-full inline-block ${
                                latestRun.status === 'completed' ? 'bg-emerald-50 text-emerald-600' : 
                                latestRun.status === 'running' ? 'bg-blue-50 text-blue-600' : 'bg-rose-50 text-rose-600'
                              }`}>{latestRun.status === 'completed' ? '已完成' : latestRun.status === 'running' ? '运行中' : '失败'}</div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {currentView === 'full-leaderboard' && (
            <FullLeaderboardView onBack={() => setCurrentView('dashboard')} />
          )}

          {currentView === 'plaza' && (
            <div className="flex gap-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
              {/* Left Sidebar Filters */}
              <div className="w-48 shrink-0 space-y-8">
                <div>
                  <h3 className="text-sm font-bold text-slate-900 mb-4">模型系列</h3>
                  <div className="flex flex-wrap gap-2">
                    {['DeepSeek', 'Kimi', 'Oxygen', 'Qwen', 'GLM', 'JoyAI'].map(series => (
                      <button key={series} className="px-2 py-1 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded text-[11px] font-medium transition-colors">
                        {series}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900 mb-4">模型能力</h3>
                  <div className="flex flex-wrap gap-2">
                    {['文本生成', '逻辑推理', '代码生成', '图像理解'].map(ability => (
                      <button key={ability} className="px-2 py-1 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded text-[11px] font-medium transition-colors">
                        {ability}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Main Content Area */}
              <div className="flex-1 space-y-6">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                  <div className="flex gap-2 bg-slate-100 p-1 rounded-xl w-fit">
                    <button className="px-4 py-1.5 text-xs font-bold bg-white text-blue-600 rounded-lg shadow-sm">全部</button>
                    <button className="px-4 py-1.5 text-xs font-medium text-slate-500 hover:text-slate-700">通用模型</button>
                    <button className="px-4 py-1.5 text-xs font-medium text-slate-500 hover:text-slate-700">领域模型</button>
                  </div>
                  <div className="relative flex-1 md:w-80">
                    <Search className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                    <input 
                      type="text" 
                      placeholder="搜索模型名称" 
                      className="w-full pr-10 pl-4 py-2 bg-white border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition-all"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                  {PLAZA_MODELS_DATA.map(model => (
                    <div key={model.id} className="bg-white rounded-2xl border border-slate-200 shadow-sm hover:border-blue-500 transition-all group flex flex-col overflow-hidden">
                      <div className="p-6 flex-1">
                        <div className="flex items-start gap-4 mb-4">
                          <div className="w-12 h-12 bg-slate-900 rounded-xl flex items-center justify-center text-white shrink-0">
                            {model.series === 'GLM' ? <span className="font-black text-lg">Z</span> : 
                             model.series === 'Oxygen' ? <div className="w-6 h-6 rounded-full border-4 border-blue-400" /> :
                             model.series === 'DeepSeek' ? <div className="w-6 h-6 bg-blue-500 rounded-lg rotate-45" /> :
                             model.series === 'Kimi' ? <div className="w-6 h-6 bg-slate-800 rounded-full" /> :
                             model.series === 'JoyAI' ? <div className="w-6 h-6 bg-blue-600 rounded-full flex items-center justify-center text-[10px]">Joy</div> :
                             <Cpu size={24} />}
                          </div>
                          <div className="flex-1 min-w-0">
                            <h3 className="text-base font-bold text-slate-900 truncate">{model.name}</h3>
                            <div className="flex flex-wrap gap-1 mt-1">
                              {model.tags.slice(0, 4).map(tag => (
                                <span key={tag} className="text-[10px] font-bold px-1.5 py-0.5 bg-slate-50 text-slate-400 rounded">
                                  {tag}
                                </span>
                              ))}
                            </div>
                          </div>
                        </div>
                        <p className="text-xs text-slate-500 line-clamp-3 mb-4 leading-relaxed h-12">
                          {model.description}
                        </p>
                        <div className="flex items-center justify-between text-[11px] text-slate-400 mt-auto">
                          <span>更新于 {model.updatedAt}</span>
                          <div className="flex items-center gap-1">
                            <Activity size={12} />
                            <span>{model.views}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Pagination */}
                <div className="flex items-center justify-end gap-4 pt-4">
                  <span className="text-xs text-slate-500">共 12 条</span>
                  <div className="flex items-center gap-1">
                    <button className="w-8 h-8 flex items-center justify-center rounded border border-slate-200 text-slate-400 hover:bg-slate-50">
                      <ChevronRight size={16} className="rotate-180" />
                    </button>
                    <button className="w-8 h-8 flex items-center justify-center rounded border border-blue-600 bg-blue-600 text-white text-xs font-bold">1</button>
                    <button className="w-8 h-8 flex items-center justify-center rounded border border-slate-200 text-slate-600 text-xs hover:bg-slate-50">2</button>
                    <button className="w-8 h-8 flex items-center justify-center rounded border border-slate-200 text-slate-400 hover:bg-slate-50">
                      <ChevronRight size={16} />
                    </button>
                  </div>
                  <div className="flex items-center gap-2 px-3 py-1.5 border border-slate-200 rounded text-xs text-slate-600">
                    <span>9条/页</span>
                    <ChevronDown size={14} />
                  </div>
                </div>
              </div>
            </div>
          )}

          {currentView === 'finetuning' && (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="flex justify-between items-center">
                <div>
                  <h2 className="text-xl font-bold text-slate-900">模型微调</h2>
                  <p className="text-sm text-slate-500 mt-1">通过 SFT 或 RLHF 训练您的专属模型</p>
                </div>
                <button className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 text-sm font-medium transition-all shadow-sm">
                  <Plus size={18} />
                  创建微调任务
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <StatCard label="累计任务" value="42" icon={Box} />
                <StatCard label="正在运行" value="3" icon={Activity} />
                <StatCard label="训练成功率" value="92%" trend={2.4} icon={CheckCircle2} />
              </div>

              <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="p-4 border-b border-slate-100 flex flex-wrap gap-4 items-center justify-between bg-slate-50/30">
                  <div className="flex gap-3">
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                      <input 
                        type="text" 
                        placeholder="搜索任务名称..." 
                        className="pl-9 pr-4 py-2 bg-white border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 w-64"
                      />
                    </div>
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-50/30 border-b border-slate-100">
                        <th className="px-6 py-3 text-[11px] font-bold text-slate-400 uppercase tracking-wider">任务名称</th>
                        <th className="px-6 py-3 text-[11px] font-bold text-slate-400 uppercase tracking-wider">基座模型</th>
                        <th className="px-6 py-3 text-[11px] font-bold text-slate-400 uppercase tracking-wider">训练数据集</th>
                        <th className="px-6 py-3 text-[11px] font-bold text-slate-400 uppercase tracking-wider">状态</th>
                        <th className="px-6 py-3 text-[11px] font-bold text-slate-400 uppercase tracking-wider">耗时</th>
                        <th className="px-6 py-3 text-[11px] font-bold text-slate-400 uppercase tracking-wider">创建时间</th>
                        <th className="px-6 py-3 text-[11px] font-bold text-slate-400 uppercase tracking-wider text-right">操作</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {MOCK_FINETUNE_TASKS.map((task) => (
                        <tr key={task.id} className="hover:bg-slate-50/50 transition-colors">
                          <td className="px-6 py-4 font-medium text-slate-900">{task.name}</td>
                          <td className="px-6 py-4 text-sm text-slate-600">{task.baseModel}</td>
                          <td className="px-6 py-4 text-sm text-slate-600">{task.dataset}</td>
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-2">
                              <div className={`w-1.5 h-1.5 rounded-full ${
                                task.status === 'completed' ? 'bg-emerald-500' : 
                                task.status === 'running' ? 'bg-blue-500 animate-pulse' : 'bg-rose-500'
                              }`} />
                              <span className="text-sm text-slate-600">
                                {task.status === 'completed' ? '已完成' : task.status === 'running' ? '训练中' : '失败'}
                              </span>
                            </div>
                          </td>
                          <td className="px-6 py-4 text-sm text-slate-600">{task.duration}</td>
                          <td className="px-6 py-4 text-xs text-slate-400">{task.createdAt}</td>
                          <td className="px-6 py-4 text-right">
                            <div className="flex justify-end gap-3 text-blue-600 text-xs font-bold">
                              <button className="hover:underline">详情</button>
                              <button className="hover:underline text-rose-500">删除</button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {currentView === 'evaluation' && (
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
              {selectedRun ? (
                <RunDetailsView 
                  run={selectedRun} 
                  task={selectedTask} 
                  onBack={() => setSelectedRun(null)} 
                />
              ) : selectedTask ? (
                <TaskDetailView 
                  task={selectedTask} 
                  onBack={() => setSelectedTask(null)} 
                  onNewRun={(task: EvalTask) => openModal(task.type, true, task)}
                  onViewRunDetails={(run: any) => setSelectedRun(run)}
                  onDeleteRun={(runId: string) => handleDeleteRun(selectedTask.id, runId)}
                  onToggleAutoEval={handleToggleAutoEval}
                />
              ) : (
                <EvaluationList 
                  onNewTask={(type: 'benchmark' | 'business') => openModal(type)} 
                  onViewTask={handleViewTask}
                  tasks={tasks}
                  onBack={() => setCurrentView('dashboard')}
                />
              )}
            </div>
          )}

          {currentView === 'experience' && (
            <div className="flex flex-col h-[calc(100vh-160px)] bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm animate-in fade-in slide-in-from-bottom-4 duration-500">
              {/* Experience Header */}
              <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-white shrink-0">
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-2 px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg">
                    <span className="text-xs font-bold text-slate-500">模型</span>
                    <select className="text-sm font-bold text-slate-900 bg-transparent focus:outline-none cursor-pointer">
                      <option>GLM-5</option>
                      <option>DeepSeek-V3.2</option>
                      <option>OxygenLLM-32B</option>
                    </select>
                  </div>
                  <div className="h-4 w-[1px] bg-slate-200" />
                  <div className="flex gap-2">
                    <button className="text-xs font-bold px-3 py-1.5 text-slate-600 hover:bg-slate-50 rounded-lg transition-all flex items-center gap-1.5">
                      <Zap size={14} className="text-amber-500" />
                      API 集成
                    </button>
                    <button className="text-xs font-bold px-3 py-1.5 text-slate-600 hover:bg-slate-50 rounded-lg transition-all flex items-center gap-1.5">
                      <LayoutGrid size={14} className="text-blue-500" />
                      模型对比
                    </button>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <button className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-50 rounded-lg transition-all">
                    <History size={18} />
                  </button>
                  <button className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-50 rounded-lg transition-all">
                    <RotateCcw size={18} />
                  </button>
                </div>
              </div>

              {/* Chat Area */}
              <div className="flex-1 overflow-y-auto p-8 space-y-8 bg-slate-50/30">
                {/* User Message */}
                <div className="flex justify-end">
                  <div className="max-w-[70%] bg-blue-600 text-white p-4 rounded-2xl rounded-tr-none shadow-md shadow-blue-100">
                    <p className="text-sm leading-relaxed">
                      帮我分析一下 OxygenLLM-32B 在零售行业的优势，并给出一个具体的应用场景。
                    </p>
                  </div>
                </div>

                {/* AI Message */}
                <div className="flex gap-4">
                  <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white font-black text-xs shadow-md shrink-0">O</div>
                  <div className="max-w-[85%] space-y-4">
                    <div className="bg-white p-5 rounded-2xl rounded-tl-none border border-slate-200 shadow-sm space-y-4">
                      {/* Deep Thinking Section */}
                      <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                        <div className="flex items-center gap-2 text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">
                          <Sparkles size={12} className="text-blue-500" />
                          深度思考中...
                        </div>
                        <p className="text-xs text-slate-500 leading-relaxed italic">
                          用户询问 OxygenLLM-32B 在零售行业的优势。我需要从模型规模、训练数据、推理速度以及特定任务的表现（如意图识别、摘要生成）来分析。同时需要构思一个贴合实际的零售应用场景，如智能客服或库存管理建议。
                        </p>
                      </div>

                      <div className="text-sm text-slate-800 leading-relaxed space-y-3">
                        <p>OxygenLLM-32B 在零售行业具有显著优势，主要体现在以下几个方面：</p>
                        <ul className="list-disc pl-5 space-y-2">
                          <li><span className="font-bold">精准的意图识别：</span> 在私有零售数据集上的评测显示，其意图识别准确率达到 92.5%，远超通用模型。</li>
                          <li><span className="font-bold">高效的推理性能：</span> 32B 的参数规模在保证能力的同时，提供了极快的首 Token 响应速度。</li>
                          <li><span className="font-bold">行业知识增强：</span> 经过大量零售行业语料的预训练，熟悉行业术语和业务逻辑。</li>
                        </ul>
                        <p className="font-bold mt-4">具体应用场景：智能售后客服助手</p>
                        <p>在处理复杂的退换货请求时，模型可以自动识别用户的负面情绪，并根据公司的售后政策，实时生成个性化的安抚话术和处理建议，显著提升客户满意度。</p>
                      </div>

                      {/* Metrics Footer */}
                      <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                        <div className="flex gap-4">
                          <div className="flex flex-col">
                            <span className="text-[9px] font-bold text-slate-400 uppercase">首Token耗时</span>
                            <span className="text-xs font-bold text-slate-700">124ms</span>
                          </div>
                          <div className="flex flex-col">
                            <span className="text-[9px] font-bold text-slate-400 uppercase">总耗时</span>
                            <span className="text-xs font-bold text-slate-700">1.2s</span>
                          </div>
                          <div className="flex flex-col">
                            <span className="text-[9px] font-bold text-slate-400 uppercase">Token消耗</span>
                            <span className="text-xs font-bold text-slate-700">452</span>
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <button className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all">
                            <ThumbsUp size={14} />
                          </button>
                          <button className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-all">
                            <ThumbsDown size={14} />
                          </button>
                          <button className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-all">
                            <Copy size={14} />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Input Area */}
              <div className="p-6 bg-white border-t border-slate-100 shrink-0">
                <div className="max-w-4xl mx-auto relative">
                  <textarea 
                    placeholder="输入您的问题，Shift + Enter 换行"
                    className="w-full px-4 py-4 pr-32 bg-slate-50 border border-slate-200 rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/10 focus:border-blue-500 transition-all resize-none h-32"
                  />
                  <div className="absolute right-3 bottom-3 flex items-center gap-2">
                    <button className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-xl transition-all">
                      <Image size={20} />
                    </button>
                    <button className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-xl transition-all">
                      <Upload size={20} />
                    </button>
                    <button className="bg-blue-600 text-white p-2.5 rounded-xl hover:bg-blue-700 shadow-lg shadow-blue-100 transition-all">
                      <Send size={20} />
                    </button>
                  </div>
                </div>
                <p className="text-center text-[10px] text-slate-400 mt-3">
                  内容由 AI 生成，请注意甄别。
                </p>
              </div>
            </div>
          )}

          {currentView === 'api-key' && (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="flex justify-between items-center">
                <div>
                  <h2 className="text-xl font-bold text-slate-900">API Key</h2>
                  <p className="text-sm text-slate-500 mt-1">管理您的 API 访问密钥，用于集成模型服务</p>
                </div>
                <button className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 text-sm font-medium transition-all shadow-sm">
                  <Plus size={18} />
                  申请 API Key
                </button>
              </div>

              <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="p-4 border-b border-slate-100 flex flex-wrap gap-4 items-center justify-between bg-slate-50/30">
                  <div className="flex gap-3">
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                      <input 
                        type="text" 
                        placeholder="搜索 API Key / 描述..." 
                        className="pl-9 pr-4 py-2 bg-white border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 w-64"
                      />
                    </div>
                    <select className="px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm text-slate-600 focus:outline-none">
                      <option>所有状态</option>
                      <option>已启用</option>
                      <option>已禁用</option>
                    </select>
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-50/30 border-b border-slate-100">
                        <th className="px-6 py-3 text-[11px] font-bold text-slate-400 uppercase tracking-wider">API Key</th>
                        <th className="px-6 py-3 text-[11px] font-bold text-slate-400 uppercase tracking-wider">描述</th>
                        <th className="px-6 py-3 text-[11px] font-bold text-slate-400 uppercase tracking-wider">所属部门</th>
                        <th className="px-6 py-3 text-[11px] font-bold text-slate-400 uppercase tracking-wider">创建人</th>
                        <th className="px-6 py-3 text-[11px] font-bold text-slate-400 uppercase tracking-wider">创建时间</th>
                        <th className="px-6 py-3 text-[11px] font-bold text-slate-400 uppercase tracking-wider">状态</th>
                        <th className="px-6 py-3 text-[11px] font-bold text-slate-400 uppercase tracking-wider text-right">操作</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {[
                        { id: 'ak-1', key: 'sk-ox....8f2d', desc: '零售业务线生产环境', dept: '零售事业部', owner: 'lijiefeng13', time: '2024-03-15 10:00', status: 'active' },
                        { id: 'ak-2', key: 'sk-ox....3a1c', desc: '金融业务线测试环境', dept: '金融事业部', owner: 'zhangsan', time: '2024-03-18 14:20', status: 'active' },
                        { id: 'ak-3', key: 'sk-ox....9e4b', desc: '个人开发测试', dept: '技术中心', owner: 'lijiefeng13', time: '2024-03-20 09:00', status: 'disabled' },
                      ].map((item) => (
                        <tr key={item.id} className="hover:bg-slate-50/50 transition-colors">
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-2">
                              <code className="text-xs font-mono bg-slate-100 px-2 py-1 rounded text-slate-700">{item.key}</code>
                              <button className="p-1 text-slate-400 hover:text-blue-600 transition-colors"><Copy size={12} /></button>
                            </div>
                          </td>
                          <td className="px-6 py-4 text-sm text-slate-600">{item.desc}</td>
                          <td className="px-6 py-4 text-sm text-slate-600">{item.dept}</td>
                          <td className="px-6 py-4 text-sm text-slate-600">{item.owner}</td>
                          <td className="px-6 py-4 text-xs text-slate-400">{item.time}</td>
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-2">
                              <div className={`w-1.5 h-1.5 rounded-full ${item.status === 'active' ? 'bg-emerald-500' : 'bg-slate-300'}`} />
                              <span className="text-sm text-slate-600">{item.status === 'active' ? '已启用' : '已禁用'}</span>
                            </div>
                          </td>
                          <td className="px-6 py-4 text-right">
                            <div className="flex justify-end gap-3 text-blue-600 text-xs font-bold">
                              <button className="hover:underline">编辑</button>
                              <button className="hover:underline text-rose-500">禁用</button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {currentView === 'monitoring' && (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="flex justify-between items-center">
                <div>
                  <h2 className="text-xl font-bold text-slate-900">模型监控</h2>
                  <p className="text-sm text-slate-500 mt-1">实时监控模型调用量、耗时及 Token 消耗情况</p>
                </div>
                <div className="flex gap-2">
                  <button className="px-4 py-2 bg-white border border-slate-200 rounded-lg text-sm font-medium text-slate-600 hover:bg-slate-50 flex items-center gap-2">
                    <Calendar size={16} />
                    最近 24 小时
                  </button>
                  <button className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition-all shadow-sm">
                    刷新数据
                  </button>
                </div>
              </div>

              {/* Monitoring Tabs */}
              <div className="flex border-b border-slate-200">
                <button className="px-6 py-3 border-b-2 border-blue-600 text-sm font-bold text-blue-600">模型列表</button>
                <button className="px-6 py-3 border-b-2 border-transparent text-sm font-medium text-slate-500 hover:text-slate-700">API Key 列表</button>
              </div>

              {/* Filters */}
              <div className="grid grid-cols-4 gap-4 bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase">模型标识</label>
                  <select className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none">
                    <option>全部模型</option>
                    <option>GLM-5</option>
                    <option>DeepSeek-V3.2</option>
                    <option>OxygenLLM-32B</option>
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase">厂商</label>
                  <select className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none">
                    <option>全部厂商</option>
                    <option>智谱 AI</option>
                    <option>深度求索</option>
                    <option>Oxygen</option>
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase">来源</label>
                  <select className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none">
                    <option>全部来源</option>
                    <option>模型广场</option>
                    <option>我的模型</option>
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase">负责人</label>
                  <input type="text" placeholder="搜索负责人..." className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none" />
                </div>
              </div>

              {/* Monitoring Table */}
              <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse min-w-[1200px]">
                    <thead>
                      <tr className="bg-slate-50/30 border-b border-slate-100">
                        <th className="px-6 py-3 text-[11px] font-bold text-slate-400 uppercase tracking-wider">模型标识</th>
                        <th className="px-6 py-3 text-[11px] font-bold text-slate-400 uppercase tracking-wider">厂商</th>
                        <th className="px-6 py-3 text-[11px] font-bold text-slate-400 uppercase tracking-wider">来源</th>
                        <th className="px-6 py-3 text-[11px] font-bold text-slate-400 uppercase tracking-wider text-center">调用量</th>
                        <th className="px-6 py-3 text-[11px] font-bold text-slate-400 uppercase tracking-wider text-center">失败数</th>
                        <th className="px-6 py-3 text-[11px] font-bold text-slate-400 uppercase tracking-wider text-center">平均耗时 (ms)</th>
                        <th className="px-6 py-3 text-[11px] font-bold text-slate-400 uppercase tracking-wider text-center">Token 消耗 (k)</th>
                        <th className="px-6 py-3 text-[11px] font-bold text-slate-400 uppercase tracking-wider">负责人</th>
                        <th className="px-6 py-3 text-[11px] font-bold text-slate-400 uppercase tracking-wider text-right">操作</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {[
                        { id: 1, name: 'GLM-5', vendor: '智谱 AI', source: '模型广场', calls: '12.5k', failed: '12', latency: '850', tokens: '45.2', owner: 'lijiefeng13' },
                        { id: 2, name: 'Oxygen-Retail-Finetune', vendor: 'Oxygen', source: '我的模型', calls: '8.2k', failed: '5', latency: '620', tokens: '28.1', owner: 'lijiefeng13' },
                        { id: 3, name: 'DeepSeek-V3.2', vendor: '深度求索', source: '模型广场', calls: '25.1k', failed: '45', latency: '1240', tokens: '89.4', owner: 'zhangsan' },
                      ].map((item) => (
                        <tr key={item.id} className="hover:bg-slate-50/50 transition-colors">
                          <td className="px-6 py-4 font-medium text-slate-900">{item.name}</td>
                          <td className="px-6 py-4 text-sm text-slate-600">{item.vendor}</td>
                          <td className="px-6 py-4">
                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider ${
                              item.source === '模型广场' ? 'bg-blue-50 text-blue-600' : 'bg-indigo-50 text-indigo-600'
                            }`}>
                              {item.source}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-center text-sm font-bold text-slate-700">{item.calls}</td>
                          <td className="px-6 py-4 text-center text-sm font-bold text-rose-600">{item.failed}</td>
                          <td className="px-6 py-4 text-center text-sm font-bold text-slate-700">{item.latency}</td>
                          <td className="px-6 py-4 text-center text-sm font-bold text-slate-700">{item.tokens}</td>
                          <td className="px-6 py-4 text-sm text-slate-600">{item.owner}</td>
                          <td className="px-6 py-4 text-right">
                            <button className="text-xs font-bold text-blue-600 hover:underline">查看日志</button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {currentView === 'my-models' && (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                  <h2 className="text-xl font-bold text-slate-900">我的模型</h2>
                  <p className="text-sm text-slate-500 mt-1">管理您在平台上微调及导入的模型版本</p>
                </div>
                <div className="flex gap-3 w-full md:w-auto">
                  <div className="relative flex-1 md:w-64">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                    <input 
                      type="text" 
                      placeholder="搜索模型名称..." 
                      value={myModelsSearch}
                      onChange={e => setMyModelsSearch(e.target.value)}
                      className="w-full pl-9 pr-4 py-2 bg-white border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition-all"
                    />
                  </div>
                  <button className="bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 px-4 py-2 rounded-lg flex items-center gap-2 text-sm font-medium transition-all shadow-sm shrink-0">
                    <Plus size={18} />
                    导入模型
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {filteredMyModels.map(model => (
                  <div key={model.id} className="bg-white rounded-2xl border border-slate-200 shadow-sm hover:border-blue-500 transition-all group overflow-hidden flex flex-col">
                    <div className="p-6 flex-1">
                      <div className="flex justify-between items-start mb-4">
                        <div className="p-3 bg-indigo-50 rounded-xl text-indigo-600 group-hover:bg-indigo-600 group-hover:text-white transition-colors">
                          <Box size={24} />
                        </div>
                        <div className="flex flex-col items-end gap-2">
                          <span className={`text-[10px] font-bold px-2 py-1 rounded-full uppercase tracking-wider ${
                            model.status === 'published' ? 'bg-emerald-50 text-emerald-600' : 
                            model.status === 'training' ? 'bg-blue-50 text-blue-600 animate-pulse' : 'bg-rose-50 text-rose-600'
                          }`}>
                            {model.status === 'published' ? '已发布' : model.status === 'training' ? '训练中' : '训练失败'}
                          </span>
                          {model.metrics && (
                            <span className="text-[10px] font-bold text-slate-400">Acc: {(model.metrics.accuracy * 100).toFixed(1)}%</span>
                          )}
                        </div>
                      </div>
                      <h3 className="text-lg font-bold text-slate-900 mb-1">{model.name}</h3>
                      <div className="flex items-center gap-2 mb-3">
                        <span className="text-xs font-bold text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded">v{model.version}</span>
                        <span className="text-xs text-slate-400">基于 {model.baseModel}</span>
                      </div>
                      <p className="text-sm text-slate-500 line-clamp-2 mb-4 leading-relaxed h-10">
                        {model.description}
                      </p>
                      
                      <div className="grid grid-cols-2 gap-3 mb-4 p-3 bg-slate-50 rounded-xl">
                        <div>
                          <div className="text-[9px] font-bold text-slate-400 uppercase">Epochs</div>
                          <div className="text-xs font-bold text-slate-700">{model.trainingConfig?.epochs}</div>
                        </div>
                        <div>
                          <div className="text-[9px] font-bold text-slate-400 uppercase">Learning Rate</div>
                          <div className="text-xs font-bold text-slate-700">{model.trainingConfig?.lr}</div>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <div className="flex items-center gap-2 text-[11px] text-slate-400">
                          <Database size={12} />
                          <span className="font-mono truncate">{model.cfsPath}</span>
                        </div>
                        <div className="flex items-center gap-2 text-[11px] text-slate-400">
                          <Clock size={12} />
                          <span>创建于 {model.createdAt}</span>
                        </div>
                      </div>
                    </div>
                    <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex gap-2">
                      <button 
                        onClick={() => openModal('business', false, null, model)}
                        disabled={model.status !== 'published'}
                        className={`flex-1 py-2 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
                          model.status === 'published' 
                            ? 'bg-white border border-slate-200 text-slate-700 hover:bg-blue-50 hover:text-blue-600 hover:border-blue-200' 
                            : 'bg-slate-100 border border-slate-100 text-slate-300 cursor-not-allowed'
                        }`}
                      >
                        <TestTube2 size={14} />
                        评测
                      </button>
                      <button 
                        onClick={() => handleOpenPublishModal(model)}
                        disabled={model.status !== 'published'}
                        className={`flex-1 py-2 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
                          model.status === 'published' 
                            ? 'bg-blue-600 text-white hover:bg-blue-700 shadow-sm shadow-blue-100' 
                            : 'bg-slate-100 border border-slate-100 text-slate-300 cursor-not-allowed'
                        }`}
                      >
                        <UploadCloud size={14} />
                        发布
                      </button>
                      <button className="p-2 bg-white border border-slate-200 text-slate-400 rounded-lg hover:text-slate-900 transition-all">
                        <MoreHorizontal size={16} />
                      </button>
                    </div>
                  </div>
                ))}
                
                <button className="border-2 border-dashed border-slate-200 rounded-2xl p-8 flex flex-col items-center justify-center gap-3 text-slate-400 hover:border-blue-400 hover:text-blue-500 hover:bg-blue-50/30 transition-all min-h-[320px]">
                  <div className="w-12 h-12 bg-slate-50 rounded-full flex items-center justify-center">
                    <Plus size={24} />
                  </div>
                  <div className="text-center">
                    <div className="text-sm font-bold">开始新的微调</div>
                    <div className="text-xs mt-1">训练属于您的专属模型</div>
                  </div>
                </button>
              </div>
            </div>
          )}
        </div>
      </main>

      {isPublishModalOpen && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
              <h3 className="text-lg font-bold text-slate-900">发布模型</h3>
              <button onClick={() => setIsPublishModalOpen(false)} className="text-slate-400 hover:text-slate-600 transition-colors">
                <X size={20} />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-1">模型名称</label>
                <input 
                  type="text" 
                  value={publishForm.name}
                  onChange={e => setPublishForm({...publishForm, name: e.target.value})}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-1">描述</label>
                <textarea 
                  value={publishForm.description}
                  onChange={e => setPublishForm({...publishForm, description: e.target.value})}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 h-24 resize-none"
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-1">负责人</label>
                <input 
                  type="text" 
                  value={publishForm.owner}
                  onChange={e => setPublishForm({...publishForm, owner: e.target.value})}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-1">关联评测任务与运行 <span className="text-xs text-slate-400 font-normal">(用于在榜单展示得分)</span></label>
                <select 
                  value={publishForm.evalRunId}
                  onChange={e => setPublishForm({...publishForm, evalRunId: e.target.value})}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 bg-white"
                >
                  <option value="">请选择评测运行记录</option>
                  {tasks.map(t => (
                    <optgroup key={t.id} label={t.name}>
                      {t.runs.map((r: any) => (
                        <option key={r.id} value={r.id}>{r.name} ({r.model}) - {r.score}分</option>
                      ))}
                    </optgroup>
                  ))}
                </select>
              </div>
            </div>
            <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex justify-end gap-3">
              <button 
                onClick={() => setIsPublishModalOpen(false)}
                className="px-4 py-2 text-sm font-bold text-slate-600 hover:bg-slate-100 rounded-lg transition-all"
              >
                取消
              </button>
              <button 
                onClick={handlePublishSubmit}
                disabled={!publishForm.name || !publishForm.owner}
                className="px-6 py-2 bg-blue-600 text-white text-sm font-bold rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed shadow-sm shadow-blue-100 transition-all flex items-center gap-2"
              >
                <UploadCloud size={16} />
                发起审批
              </button>
            </div>
          </div>
        </div>
      )}

      {showPublishSuccess && (
        <div className="fixed bottom-8 left-1/2 -translate-x-1/2 z-50 animate-in slide-in-from-bottom-4 duration-300">
          <div className="bg-slate-900 text-white px-6 py-3 rounded-full shadow-2xl flex items-center gap-3 border border-slate-800">
            <CheckCircle2 size={18} className="text-emerald-400" />
            <span className="text-sm font-medium">已发起审批，请等待平台确认</span>
          </div>
        </div>
      )}
    </div>
  </div>
);
}
