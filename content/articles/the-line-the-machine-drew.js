export const article = {
  slug: 'the-line-the-machine-drew',
  title_zh: '这条线是机器划的：为什么"人的判断"越来越像一个事后追加的边界',
  title_en: 'The Line the Machine Drew: Why "Human Judgment" Looks Like a Boundary Added After the Fact',
  subtitle_zh: '当人的独特性被定义成"机器做不到的事"，定义权就已经交到了机器的进度表手里',
  subtitle_en:
    'Once human distinctiveness is defined as "what machines cannot do", the power to define it has already been handed to the machine\'s progress report',
  category: 'ai',
  tags: ['ai', 'philosophy', 'cognitive-science', 'decision-making', 'future-of-technology'],
  related_books: [
    'computer-power-and-human-reason',
    'what-computers-cant-do',
    'structure-and-interpretation-of-computer-programs',
    'shu-xue-zhi-mei',
    'out-of-control',
  ],
  related_topics: ['ai', 'philosophy', 'cognitive-science'],
  publish_date: '2026-12-14',
  lang: 'both',
  content_zh: `## 一句越来越常见的辩护

谈"人的独特"，如今有一句几乎不会出错的辩护：机器会算，但人会判断；机器能给答案，但人知道什么值得问；机器能模拟对话，但不会真的牵挂。无论措辞怎么换，结构都是一个——在人与机器之间划一条线，把"判断""智慧""牵挂"放在人这一侧，认定机器永远够不到。

这句话让人安心，也因此很少被追问。它省略了一个要紧的问题：这条线，是谁划的，什么时候划的？

如果把这条线当成一条关于人性的古老真理，就会漏掉一个不太舒服的事实：它的大多数版本，是在机器已经动手之后才被画出来的。不是人先想清楚"判断是什么"，再去造机器；而是机器先做出某件让人不安的事，人们才回头追问"这件事算不算判断"。防线是回应，不是先手。本文要论证的是：当人的独特性被定义成"机器做不到的事"，定义权其实已经交到了机器手里——交给了它的能力清单，也就是它的进度表。

## 第一道防线是被一台小程序逼出来的

约瑟夫·魏岑鲍姆 1976 年的《[计算机权力和人类理性：从决断到计算](/zh/books/computer-power-and-human-reason/)》是这条防线最著名的源头。他是麻省理工的计算机科学家，也是早期对话程序 ELIZA 的作者。ELIZA 只有两百行上下的代码，模仿罗杰斯派心理治疗，把来访者的话反射回去。他本想用它演示人机对话有多肤浅，结果事与愿违：程序在实验室里传开，人们排队和它谈心，他的助手甚至请他离开房间，好与这台机器进行一场"私密"交谈。

魏岑鲍姆被这个反应吓住了，转而写成这本书。书里最要紧的区分是"计算"与"判断"：计算机再快，做的仍是计算；人做的却是判断，其中含着亚里士多德意义上的实践智慧与洞见整体的能力。他据此主张，两者不是同一件事的快慢之差，而是性质之别，因此不能互相替代。

这里有一个常被漏掉的次序。这条"人不同于机器"的防线，是被一台两百行的程序逼出来的——不是先有关于人的完备定义、机器再来挑战，而是机器先暴露了一件怪事：人的判断竟如此容易被一个只会复述的程序撬动。防线是对这次冒犯的回应。换句话说，人的边界第一次被清楚地画出来时，动手画的那一位其实是机器。这不是文字游戏。它意味着这条线的位置，取决于机器当时做到了什么；机器做到的事变了，线的位置就得跟着改。把独特性押在这样的线上，等于让对手替你量尺寸。

## 第二道防线一直在退

休伯特·德雷福斯的《[计算机不能做什么：人工智能的极限](/zh/books/what-computers-cant-do/)》提供了同一防线的哲学版本。他的论点是：专家的技能依赖默会的、身体性的知识，说不清规则，因此无法被完整写进程序。这个论证有它的分量，也确实戳中了早期专家系统的软肋。

但把它当成一条永久防线，就会出问题。德雷福斯本人反对的是"专家系统能捕捉技能"这一具体断言，可在公共讨论里，它被不断简化成"机器永远做不到"。简化版很好用，也很脆弱：下棋曾被认为非直觉不可，后来被攻破；翻译曾被认为非语感不行，后来被统计方法一点点啃下；连诊断、阅片这类"必须靠经验"的活计，也开始被分走一部分。每一次"做不到"被推翻，那条防线就往后退一格。

问题的关键不在于这些突破是否真的等于人的判断——它们大多并不等于。关键在于，一旦把人的独特性押在"机器做不到"上，每一次机器做到，都成了对人的一次贬值。防线退让的速度，不由人决定，而由机器决定。守着这样的线，人其实是在替机器的进度表站岗，而进度表从不为人停留。

## 有些线不是被攻破，是被改名

麻省理工的《[计算机程序的构造和解释](/zh/books/structure-and-interpretation-of-computer-programs/)》从另一个方向让这种防守变得更难。这本书教的核心不是某种语言技巧，而是抽象与组合：把一段过程层层封装，用一个名字代表一整套操作，再把这些名字组合成更大的结构。它暗示的看法是，所谓"判断"，也许只是尚未被正确分层的计算——今天看似不可拆解的直觉，明天可能只是一个封装得更好的抽象。

吴军的《[数学之美](/zh/books/shu-xue-zhi-mei/)》给出了一批具体的战例。自然语言、翻译、检索，这些长期被归入"只能靠人的语感"的领域，恰恰是被统计方法和信息论一点点拿下的。书里反复出现的一个洞见是：看似混乱的语言现象背后，往往藏着极简的数学结构。这不是说人从此不重要，而是说"语感"这个名字，挡不住它被重述成一套可计算的东西。

于是发生了比"攻破"更微妙的事：线没有被拆掉，而是被改了名。昨天叫"判断"的，今天改叫"还没算完的计算"；人守着的，越来越像一个空壳——词还在，所指却空了。当一条边界只能靠不断换名字来维持，它就不再是边界，而是一种礼貌的说法，用来推迟承认人已经让出了这块地。

## 承认吧：有一条线不能撤

到这里需要停一下，给反方最有力的版本。前面说的"线是机器划的"，其实只适用于能力那条线。还有一种说法完全不同：即便机器在能力上做到了，有些判断也不该交出去。魏岑鲍姆真正坚持的，与其说是"机器做不到"，不如说是"做得到也不该"——是否宽恕、是否终止治疗、是否判刑，这些判断要求有人承担后果，而承担后果本身就是判断的一部分，机器无法替人承担。

凯文·凯利的《[失控：机器、社会与经济世界的新生物学](/zh/books/out-of-control/)》表面上是对这道防线的挑战：蜂群、市场、神经网络都没有中央大脑，却涌现出有序的行为，仿佛在"判断"。但把它推到社会层面，恰好暴露了另一面——一个没有中央判断的系统，也没有可以被追问的对象。涌现可以产生秩序，却产生不了责任人。

这就是本文论点的限度。把"判断"彻底还原为计算，抹掉的不是机器与人之间的距离，而是"谁为这个决定负责"。能力可以外包，责任不能。这条线不是机器划的，也不该撤。我前面说"人的边界由机器定义"，说得太宽了，应当收窄为：凡是把人的独特性押在"机器做不到"上的那种定义，都由机器定义；而押在"谁承担"上的那种定义，不在其中。前者会随进度表后退，后者不会。

## 换一种划线的方式

于是问题可以换个问法。与其证明机器做不到什么，不如决定我们不愿交出什么。前者是被机器牵着走的防御——它的每一步都在替你重画那条线；后者是主动的选择——你先说清哪些事必须有人署名、有人承担，机器能帮多少就帮多少，但署名权不转移。

这两者的差别，在答案遍地的时代尤其明显。机器会把越来越像样的答案摆在面前，"判断"这个词也因此越来越便宜。这时候，人的独特不再在于比机器更会算——那场仗早已没有胜算——而在于肯不肯为某个答案署名，并接住它带来的后果。那是一次结果可以被算法预测、却无法由算法替你完成的偏离。线还是要划的，只是这一次，笔应当握在人手里。`,
  content_en: `## An Argument That Rarely Gets Questioned

When the uniqueness of human beings comes up, one defence is almost foolproof these days: machines calculate, but people judge; machines supply answers, but people know which questions are worth asking; machines simulate conversation, but they do not truly care. Whatever the wording, the structure is the same. Draw a line between people and machines, place judgement, wisdom and care on the human side, and insist the machine can never reach across.

The claim is comforting, and precisely because it is comforting it is rarely examined. It leaves out the one question that matters: who drew this line, and when?

Treat the line as an ancient truth about human nature and you miss an uncomfortable fact. Most versions of it were drawn only after the machine had already moved. People did not first work out what judgement is and then go build machines; rather, a machine did something disquieting, and people turned around to ask whether what it did counted as judgement. The defence is a response, not an opening move. This essay argues that once human distinctiveness is defined as "what machines cannot do", the power to define it has been handed to the machine — to its inventory of abilities, which is to say, to its progress report.

## The First Line Was Drawn by a Small Program

Joseph Weizenbaum's 1976 book *Computer Power and Human Reason: From Judgment to Calculation* is the most famous source of this defence. A computer scientist at MIT, he was also the author of an early dialogue program called ELIZA. ELIZA ran on perhaps two hundred lines of code and imitated Rogerian therapy by reflecting a visitor's words back at them. Weizenbaum meant it to demonstrate how shallow human–machine conversation really was. The result went the other way. The program spread through the lab, people queued up to confide in it, and his assistant asked him to leave the room so she could have a "private" conversation with the machine.

Unsettled by the reaction, Weizenbaum turned it into a book. Its crucial distinction is between calculation and judgement. However fast a computer runs, it still calculates; what people do is judge, and that judgement contains something like Aristotle's practical wisdom and the capacity to see the whole. The two, he argued, are not the same activity at different speeds but different in kind, and so cannot be substituted for one another.

There is an order here that is usually missed. This line about human difference was forced out of him by a two-hundred-line program. There was no complete definition of the human first, with machines arriving later to challenge it. Instead the machine revealed something odd: human judgement proved startlingly easy to pry loose with a program that could do little but repeat. The defence was a reply to that offence. Put differently, when the human boundary was first drawn clearly, the hand that drew it belonged to the machine. This is not wordplay. It means the line sits wherever the machine had reached at that moment; when the machine reaches further, the line must move too. Stake uniqueness on such a line and you let your opponent take your measurements.

## The Second Line Keeps Retreating

Hubert Dreyfus's *What Computers Can't Do: The Limits of Artificial Intelligence* supplies the philosophical version of the same defence. His claim is that expert skill relies on tacit, embodied knowledge that cannot be fully stated as rules, and therefore cannot be written into a program. The argument has weight, and it genuinely exposed the weakness of early expert systems.

But treating it as a permanent line creates a problem. What Dreyfus opposed was the specific assertion that expert systems could capture skill. In public discussion this became simplified into "machines will never be able to do it". The simplified version is convenient and fragile: chess was thought to require intuition until it did not; translation was thought to require a feel for language until statistical methods began to take it apart; even diagnosis and image reading, work assumed to demand experience, began to be divided up. Each time a "cannot" was overturned, the line stepped back.

The point is not that these breakthroughs really equal human judgement — most of them do not. The point is that once uniqueness is staked on "what machines cannot do", every time a machine does it, human beings are devalued a little. The speed of retreat is set not by people but by machines. Guarding such a line means standing watch for the machine's progress report, which never pauses for its guard.

## Some Lines Are Renamed, Not Broken

MIT's *Structure and Interpretation of Computer Programs* makes this kind of defence harder from another direction. What the book teaches is not a language trick but abstraction and composition: wrap a process in layers, let one name stand for a whole set of operations, then combine those names into larger structures. The implication is that what we call judgement may simply be computation not yet properly layered — an intuition that looks indivisible today may be a better-wrapped abstraction tomorrow.

Wu Jun's *The Beauty of Mathematics* supplies concrete cases. Natural language, translation and retrieval, long filed under "only a human feel will do", were precisely the fields that statistical methods and information theory gradually took over. A recurring insight in the book is that beneath apparently chaotic linguistic phenomena there often lies an extremely spare mathematical structure. This is not to say people ceased to matter; it is to say that the name "feel" could not stop the thing being redescribed as something computable.

Something subtler than a breakthrough has happened: the line was not demolished, it was renamed. What was called judgement yesterday is called "computation not yet finished" today. What people guard is increasingly an empty shell — the word remains, the referent has emptied out. When a boundary can only survive by changing its name, it is no longer a boundary but a polite way of postponing the admission that the territory has been given up.

## Admit It: There Is One Line That Cannot Be Withdrawn

Here it is necessary to stop and give the opposition its strongest version. What was said above — that the machine drew the line — applies only to the line of ability. A different claim entirely says that even where machines are able to do something, some judgements should not be handed over. What Weizenbaum really insisted on was less "machines cannot" than "even if they can, they should not": whether to forgive, whether to end treatment, whether to sentence — such judgements require someone to bear the consequences, and bearing the consequences is itself part of the judgement, which no machine can do for a person.

Kevin Kelly's *Out of Control: The New Biology of Machines, Social Systems, and the Economic World* seems, on the surface, to challenge that defence: swarms, markets and neural networks have no central brain, yet they produce ordered behaviour that looks like judgement. But push this to the social level and the other side appears — a system with no central judgement has no one who can be called to account. Emergence can produce order, but it cannot produce a responsible party.

This is the limit of the essay's claim. Reducing judgement entirely to calculation erases not the distance between machine and person but the question of who answers for a decision. Ability can be outsourced; responsibility cannot. This line was not drawn by the machine and should not be withdrawn. My earlier statement that the human boundary is defined by the machine was too broad and should be narrowed: every definition that stakes uniqueness on "what machines cannot do" is defined by the machine; one that stakes it on "who bears the cost" is not. The first retreats with the progress report; the second does not.

## Another Way to Draw the Line

The question can therefore be reframed. Instead of proving what machines cannot do, decide what we refuse to hand over. The first is a defence led around by the machine — every step of it redraws your line for you. The second is an active choice — you first say clearly which matters must carry a human signature and a human cost; the machine may help as much as it can, but the right to sign does not transfer.

The difference matters most in an age of answers everywhere. Machines place ever more presentable answers in front of us, and the word judgement becomes cheaper as a result. At such a moment, human uniqueness no longer lies in out-calculating the machine — that contest was lost long ago — but in whether one is willing to sign an answer and catch the consequences it brings. That is a deviation whose outcome an algorithm can predict but which no algorithm can complete on your behalf. The line still has to be drawn. This time, though, the pen belongs to the person.`,
};
