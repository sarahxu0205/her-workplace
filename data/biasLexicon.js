/**
 * 性别偏见词库数据
 * 
 * 功能说明：包含用于检测职位描述(JD)中性别偏见用语的词库
 * 数据来源：基于学术研究和招聘实践整理的性别化用语列表
 * 
 * 数据结构：
 * - masculine: 偏男性化的词汇（在JD中出现可能排斥女性求职者）
 * - feminine: 偏女性化的词汇（在JD中出现可能排斥男性求职者）
 * - neutralAlternatives: 偏见词汇的中性替代建议
 */

const genderBiasLexicon = {
    /** 偏男性化词汇及其权重（1-3，越高偏见越强） */
    masculine: [
        { word: 'aggressive', weight: 3, cn: '有攻击性的' },
        { word: 'dominant', weight: 3, cn: '主导的' },
        { word: 'competitive', weight: 2, cn: '竞争性强的' },
        { word: 'leader', weight: 1, cn: '领导者' },
        { word: 'assertive', weight: 2, cn: '强势的' },
        { word: 'ninja', weight: 3, cn: '忍者（技术极客）' },
        { word: 'rockstar', weight: 3, cn: '摇滚明星（顶尖人才）' },
        { word: 'guru', weight: 2, cn: '大师' },
        { word: 'hacker', weight: 2, cn: '黑客' },
        { word: 'superhero', weight: 2, cn: '超级英雄' },
        { word: 'warrior', weight: 3, cn: '战士' },
        { word: 'champion', weight: 2, cn: '冠军' },
        { word: 'driven', weight: 2, cn: '有驱动力的' },
        { word: 'fearless', weight: 2, cn: '无畏的' },
        { word: 'ruthless', weight: 3, cn: '无情的' },
        { word: 'tough', weight: 2, cn: '强硬的' },
        { word: 'forceful', weight: 2, cn: '有力的' },
        { word: 'ambitious', weight: 1, cn: '有野心的' },
        { word: 'confident', weight: 1, cn: '自信的' },
        { word: 'independent', weight: 1, cn: '独立的' },
        { word: 'self-reliant', weight: 2, cn: '自力更生的' },
        { word: 'individual', weight: 1, cn: '个人的' },
        { word: 'objective', weight: 1, cn: '客观的' },
        { word: 'analytical', weight: 1, cn: '分析性的' },
        { word: 'determined', weight: 1, cn: '坚定的' },
        { word: 'decisive', weight: 2, cn: '果断的' },
        { word: 'strong', weight: 1, cn: '强壮的' },
        { word: 'energetic', weight: 1, cn: '精力充沛的' },
        { word: '霸气', weight: 3, cn: '霸道的' },
        { word: '狼性', weight: 3, cn: '狼性文化' },
        { word: '拼搏', weight: 1, cn: '拼搏的' },
        { word: '征服', weight: 2, cn: '征服' },
        { word: '铁腕', weight: 3, cn: '铁腕的' },
        { word: '硬核', weight: 2, cn: '硬核的' },
        { word: '强悍', weight: 2, cn: '强悍的' },
        { word: '独当一面', weight: 2, cn: '独当一面' },
        { word: '抗压能力强', weight: 2, cn: '抗压能力强' },
        { word: '适应高强度', weight: 2, cn: '适应高强度' },
    ],

    /** 偏女性化词汇及其权重 */
    feminine: [
        { word: 'nurturing', weight: 2, cn: '有养育力的' },
        { word: 'supportive', weight: 1, cn: '支持性的' },
        { word: 'collaborative', weight: 1, cn: '协作的' },
        { word: 'empathetic', weight: 2, cn: '有同理心的' },
        { word: 'compassionate', weight: 2, cn: '有同情心的' },
        { word: 'caring', weight: 2, cn: '有爱心的' },
        { word: 'gentle', weight: 2, cn: '温柔的' },
        { word: 'patient', weight: 1, cn: '耐心的' },
        { word: 'understanding', weight: 1, cn: '善解人意的' },
        { word: 'trusting', weight: 2, cn: '信任的' },
        { word: 'warm', weight: 1, cn: '温暖的' },
        { word: 'helpful', weight: 1, cn: '乐于助人的' },
        { word: 'dedicated', weight: 1, cn: '专注的' },
        { word: 'responsible', weight: 1, cn: '负责的' },
        { word: 'dependable', weight: 1, cn: '可靠的' },
        { word: 'loyal', weight: 1, cn: '忠诚的' },
        { word: 'cooperative', weight: 1, cn: '合作的' },
        { word: 'inclusive', weight: 1, cn: '包容的' },
        { word: '细心', weight: 2, cn: '细心的' },
        { word: '耐心', weight: 1, cn: '耐心的' },
        { word: '温柔', weight: 2, cn: '温柔的' },
        { word: '贤惠', weight: 3, cn: '贤惠的' },
        { word: '照顾', weight: 2, cn: '照顾的' },
        { word: '配合', weight: 1, cn: '配合的' },
        { word: '服从', weight: 2, cn: '服从的' },
        { word: '乖巧', weight: 3, cn: '乖巧的' },
        { word: '贤内助', weight: 3, cn: '贤内助' },
    ],

    /** 中性替代建议 */
    neutralAlternatives: {
        'aggressive': ['proactive', 'results-oriented', 'dynamic', '积极主动', '结果导向'],
        'dominant': ['influential', 'impactful', 'leading', '有影响力', '有领导力'],
        'competitive': ['achievement-oriented', 'performance-driven', 'motivated', '追求卓越', '目标驱动'],
        'ninja': ['expert', 'specialist', 'professional', '专家', '专业人士'],
        'rockstar': ['top performer', 'talented professional', 'skilled contributor', '优秀人才', '资深专家'],
        'guru': ['expert', 'specialist', 'authority', '专家', '资深人士'],
        'hacker': ['developer', 'engineer', 'builder', '开发者', '工程师'],
        'warrior': ['champion', 'advocate', 'dedicated professional', '倡导者', '专注的专业人士'],
        'nurturing': ['supportive', 'mentoring', 'development-focused', '支持性', '善于培养他人'],
        'gentle': ['considerate', 'thoughtful', 'respectful', '体贴', '周到'],
        'caring': ['supportive', 'engaged', 'committed', '投入', '有责任心'],
        '霸气': ['有领导力', '有魄力', '善于决策', '有影响力'],
        '狼性': ['结果导向', '自驱力强', '追求卓越', '有进取心'],
        '贤惠': ['善于协调', '注重细节', '有条理', '善于沟通'],
        '服从': ['配合度高', '善于协作', '团队导向', '执行力强'],
        '乖巧': ['善于沟通', '灵活适应', '学习能力强', '积极向上'],
    },

    /** 常见隐性偏见短语 */
    biasedPhrases: [
        { phrase: '适合男性', type: 'direct', severity: 'high', suggestion: '删除此表述，聚焦能力要求' },
        { phrase: '仅限男性', type: 'direct', severity: 'high', suggestion: '删除此表述，这是违法的性别歧视' },
        { phrase: '男生优先', type: 'direct', severity: 'high', suggestion: '删除此表述，这是违法的性别歧视' },
        { phrase: '形象气质佳', type: 'indirect', severity: 'medium', suggestion: '改为"职业形象良好"或删除' },
        { phrase: '未婚未育', type: 'indirect', severity: 'high', suggestion: '删除此表述，这是违法的就业歧视' },
        { phrase: '不打算要孩子', type: 'indirect', severity: 'high', suggestion: '删除此表述，这是违法的就业歧视' },
        { phrase: '能接受加班', type: 'neutral', severity: 'low', suggestion: '可保留，但建议说明加班频率和补偿方式' },
        { phrase: '年龄35岁以下', type: 'indirect', severity: 'medium', suggestion: '考虑是否真的需要年龄限制，或改为经验要求' },
        { phrase: '能适应频繁出差', type: 'neutral', severity: 'low', suggestion: '可保留，但建议说明出差频率' },
        { phrase: '有亲和力', type: 'indirect', severity: 'low', suggestion: '改为"善于沟通"或"人际关系良好"' },
        { phrase: '能喝酒', type: 'indirect', severity: 'medium', suggestion: '删除此表述，与工作能力无关' },
        { phrase: '男性化', type: 'direct', severity: 'high', suggestion: '删除此表述' },
        { phrase: '女性优先', type: 'direct', severity: 'high', suggestion: '删除此表述，除非是法律允许的特殊岗位' },
        { phrase: '仅限女性', type: 'direct', severity: 'high', suggestion: '删除此表述，除非是法律允许的特殊岗位' },
        { phrase: '已婚已育优先', type: 'indirect', severity: 'high', suggestion: '删除此表述，这是违法的就业歧视' },
        { phrase: '提供住宿', type: 'neutral', severity: 'low', suggestion: '可保留，但注意可能暗示对单身者的偏好' },
    ],
};

// 示例 JD 数据
const sampleJD = `我们正在招聘一名高级产品经理，要求：

【岗位职责】
1. 负责产品规划和需求分析，带领团队完成产品迭代
2. 与研发、设计、运营团队紧密协作，推动项目落地
3. 分析用户数据，持续优化产品体验

【任职要求】
1. 本科及以上学历，5年以上产品经验
2. 有狼性精神，能承受高强度工作压力
3. 形象气质佳，沟通能力强
4. 年龄35岁以下
5. 能适应频繁出差和加班
6. aggressive，有野心，敢于挑战

【福利待遇】
- 具有竞争力的薪资
- 弹性工作制
- 丰富的团建活动`;

// 示例简历数据
const sampleResume = `张小美
女 | 28岁 | 已婚未育 | 北京

求职意向：产品经理

工作经历
2020.06 - 至今 | XX科技有限公司 | 产品经理
- 带领5人团队完成多个产品迭代
- 帮助研发团队梳理需求，配合测试完成上线
- 性格温柔细心，善于沟通协调，有亲和力
- 获得年度优秀员工称号

2018.07 - 2020.05 | YY互联网公司 | 产品助理
- 协助产品经理完成需求文档撰写
- 参与用户调研和数据分析工作
- 能够服从领导安排，执行力强

教育背景
2014.09 - 2018.06 | XX大学 | 本科 | 信息管理专业

自我评价
本人性格开朗、温柔贤惠，善于与人沟通，有较强的责任心和团队协作精神。能够承受工作压力，适应加班和出差。形象气质佳，待人真诚。`;

// 示例成就数据
const sampleAchievement = {
    desc: '带领5人团队完成电商平台改版项目',
    result: '提前2周交付，用户转化率提升15%，节省开发成本20%'
};

// 导出数据
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { genderBiasLexicon, sampleJD, sampleResume, sampleAchievement };
}
