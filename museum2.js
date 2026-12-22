/* 博物館擴建：新增 214 件、六個新館。每行：id|名稱|英文|年代|是什麼|趣聞|第三段|圖（零件庫配方） */
(function () {
  // 第四欄是第三段的小標題
  window.HALLS.forEach(function (h) { h[3] = '為什麼只能看'; });
  window.HALLS.push(
    ['effect', '效應館', '你的腦袋每天都在用的捷徑，偶爾會抄到水溝裡。', '生活裡在哪裡'],
    ['sense', '錯覺館', '眼睛沒有壞，是大腦太會幫忙。', '自己試試看'],
    ['people', '人物館', '發明這些東西的人，自己也很有故事。', '帶走一個想法'],
    ['tool', '儀器館', '想把看不見的心量出來，得先造一台機器。', '後來呢'],
    ['heart', '心情館', '開心、緊張、感動，都有人認真研究過。', '帶走一個想法'],
    ['grow', '成長館', '從還不會說話，到開始忘東忘西。', '帶走一個想法']);
  var DATA = {
person: `
neo|NEO 五大人格量表|NEO-PI-R|1992|用五個向度描述人格：神經質、外向、開放、友善、盡責。|NEO 原本是前三個向度的字首。後來補上友善和盡責，名字卻沒有跟著變長。|正式版本有版權，要由受過訓練的人使用。想體驗概念，本店有五大人格迷你版。|ruler blue happy chartl
cpi|加州心理量表|CPI|1950 年代|描述一般人的日常特質，例如自信、責任感、跟人相處的方式。|它有不少題目和 MMPI 相同，但目的不一樣：這份想看的是日子過得還可以的人。|題本與計分都有版權。|sun yellow cool scroll
sentence|語句完成測驗|Sentence Completion|20 世紀初|給你半句話，例如「我最喜歡……」，請你接完它。|早在它被拿來看人格以前，艾賓浩斯就用填空題量過孩子的能力。|答案沒有對錯，解讀很吃專業。朋友之間拿來聊天倒是不錯。|paper yellow happy bubble
wordassoc|字詞聯想測驗|Word Association Test|1900 年代初|聽到一個詞，馬上說出你想到的第一個詞。榮格用它尋找情緒的線索。|榮格不只看你說了什麼，還拿碼表看你停頓多久。|停頓的理由太多了，可能是心事，也可能是在想晚餐。|clock red wow bubble
sociogram|社會關係圖|Sociogram|1934|莫雷諾請大家寫下想和誰一組，再把答案畫成圓圈和箭頭。|這種圖可以算是現代社群網路分析的老前輩。|結果會看出誰沒被選到，在班上使用要非常小心，不該公開。|puzzle blue calm path
qsort|Q 分類法|Q-sort|1935|把一疊寫著形容句的卡片，從「最像我」排到「最不像我」。|因為每一堆能放的張數有限，你沒辦法說自己什麼都好。|卡片內容依研究而定，沒有一套通用版本可以帶回家。|card orange smug
disc|DISC 行為風格|DISC|1928 年的理論|把行為分成支配、影響、穩健、順從四種傾向，常出現在公司的教育訓練。|提出理論的馬斯頓也研究血壓測謊，還創造了神力女超人。|市面版本很多，品質不一，不適合拿來決定錄取誰。|crown violet cool
keirsey|凱爾西氣質分類|Keirsey Temperament Sorter|1978|把十六種類型再整理成四種氣質。|它跟著一本暢銷書走進很多人的書架，書名大意是「請了解我」。|題本有版權。而且分成四種人很好記，真實的人會跑來跑去。|book green smug
via|性格優勢量表|VIA Character Strengths|2004|列出二十四種優點，例如好奇、善良、幽默，看看哪些最像你。|研究者翻遍各地的哲學與宗教經典，想找出大家都稱讚的品格。|題目有版權。你也可以請朋友直接說出你的三個優點，免費。|star yellow happy hearts
darktriad|黑暗三特質|Dark Triad|2002|研究自戀、權謀、冷酷這三種不太討喜的特質為什麼常一起出現。|分數高的人不一定是壞人，這三種特質每個人身上都有一點點。|拿它替討厭的人貼標籤太容易了，所以我們鎖在櫃子裡。|cat dark smug cape
hexaco|六向度人格|HEXACO|2000 年代|在五大人格旁邊再加一項「誠實與謙遜」。|研究者比較好幾種語言裡形容人的詞，發現第六個向度一直冒出來。|題目可供研究使用，解讀仍需要對照適當的常模。|dice teal happy
szondi|桑代測驗|Szondi Test|1930 年代|看一排人物照片，選出最喜歡和最討厭的臉，據說能看出你的內心。|照片來自當時的精神科病人，選誰就被說成像誰。這個推論後來沒有得到研究支持。|它現在是歷史文物，提醒大家有故事不等於有證據。|portrait brown worry
blacky|小黑狗圖片測驗|Blacky Pictures|1950|看一隻小黑狗和家人的漫畫，說說發生了什麼事。|選狗當主角，是希望大家談狗的家庭比談自己的家庭自在。|解釋很主觀，今天已經很少人使用。|dog dark shy
lexical|字典裡的一萬八千個詞|The Lexical Study|1936|奧波特和奧德伯特翻字典，把能形容人的英文詞全部抄出來。|他們抄到將近一萬八千個。後來的五大人格就是從這種詞彙清單慢慢整理出來的。|清單太長，誰都不想填。|book blue dizzy books`,
mind: `
porteus|波提斯迷津|Porteus Maze Test|1914|用鉛筆走紙上的迷宮，不可以進死路，也不可以回頭。|它看重的是動筆之前先想一下，手很快的人反而常吃虧。|正式版本有固定的施測規則。普通迷宮你可以盡情走。|maze green worry pen
goodenough|畫人測驗|Draw-a-Man Test|1926|請孩子畫一個人，看畫裡有多少細節，用來估計發展程度。|畫得漂不漂亮不計分，有沒有記得畫脖子才是重點。|單看一張畫不能判斷聰明與否，也不能判斷心情。|crayon red happy
stanfordbinet|史丹佛比奈測驗|Stanford-Binet|1916|推孟把法國的比奈測驗改成美國版，讓「智商」這個詞紅了起來。|最早的算法是心理年齡除以實際年齡再乘一百，所以平均剛好是一百。|需要專業人員一對一施測，題目也不公開。|ruler blue smug gradcap
cattellcf|文化公平測驗|Culture Fair Test|1940 年代|只用圖形出題，希望不同語言的人都能公平作答。|後來大家發現，連「坐下來做紙筆圖形題」都是一種文化經驗。|它提醒我們，完全不受文化影響的測驗很難做到。|puzzle teal calm
torrance|托倫斯創造思考測驗|Torrance Tests|1966|給你幾條線，請你畫成別人想不到的東西。|評分不只看點子多，也看夠不夠少見、有沒有把細節補完。|計分要受訓練。畫線遊戲則人人可玩，一支筆就夠。|bulb yellow wow sparkle
bricks|磚頭有什麼用|Alternative Uses Task|1960 年代|幾分鐘內，想出一塊磚頭的各種用途。|蓋房子大家都會說。說「幫螞蟻當山」的人，在獨特性上會拿高分。|題目很有名，練習過就不準。想練創意，換成迴紋針也行。|stone red grin blocks
rat|遠距聯想測驗|Remote Associates Test|1962|看三個詞，找出能跟它們都搭上的第四個詞。|答案常在你放棄之後突然冒出來，很多人用它研究靈光一現。|每種語言都得重新出題，不能直接翻譯。|bulb orange wow thought
tower|倫敦塔|Tower of London|1982|用最少的步數，把彩色珠子搬成指定的樣子。|它的靈感來自益智玩具河內塔。邊搬邊想的人，步數常會多一點。|臨床版本有固定的圖卡與計時方式。|castle blue calm blocks
wcst|威斯康辛卡片分類|Wisconsin Card Sorting Test|1948|自己猜出卡片的分類規則。猜對一陣子之後，規則會偷偷改掉。|沒有人會告訴你規則改了，這就是測驗的重點：你多快願意放下舊方法。|由專業人員施測，知道祕密的人已經做不準了。糟糕，你剛剛知道了。|card violet dizzy qmark
moca|蒙特利爾認知評估|MoCA|2005|約十分鐘，檢查記憶、注意力、語言和畫圖。|設計它的醫師希望抓到比較輕微的認知變化。|需要受過訓練的人施測。擔心家人記性時，請找醫療人員。|brain sky calm magnify
mmse|簡式心智狀態檢查|MMSE|1975|問今天幾月幾日、請你記幾個詞、照著折一張紙。|名字裡的「迷你」是真的，做完大約只要十分鐘。|題本有版權，分數也會受教育程度影響。|clock mint calm
kohs|柯氏方塊|Kohs Block Design|1920|用塗了顏色的方塊拼出圖卡上的花樣。|後來魏氏智力測驗裡的方塊題，就是從這個點子發展出來的。|圖卡屬於正式測驗內容，不公開。|dice red smug blocks
reyfigure|雷氏複雜圖形|Rey Complex Figure|1941|先照著抄一張非常複雜的線條圖，過一陣子再憑記憶畫出來。|專業人員也會看你從哪裡開始畫：先抓大框架，還是一塊一塊拼。|圖形屬於測驗內容。看過就會影響下次的結果。|pencil orange worry scroll
dspan|數字廣度|Digit Span|1887|聽一串數字，照順序背出來。|當時倫敦的老師傑可布斯拿它測學生，一百多年後大家還在用同一招。|這件其實可以玩，本店實驗區就有。|bulb blue grin
multiple|多元智能|Multiple Intelligences|1983|加德納主張聰明不只一種，還包括音樂、身體、人際等。|老師們很喜歡，研究者則一直爭論：這些該叫智能，還是叫才能？|它是一套理論。網路上的八大智能小測驗大多沒有經過驗證。|octopus violet happy`,
exp: `
stanford|史丹佛監獄實驗|Stanford Prison Experiment|1971|把大學生隨機分成獄卒和囚犯，在地下室扮演監獄。|原定兩週，第六天就喊停。後來的資料顯示獄卒曾被引導要強硬，結論因此受到很多質疑。|受試者受到傷害，今天不會通過研究倫理審查。|door grey worry lantern
littlealbert|小艾伯特|Little Albert|1920|每次小嬰兒碰到白鼠就敲出巨響，後來他看到白鼠就哭。|研究者沒有幫他解除恐懼就結束了。他後來是誰，學者找了很久，至今仍有爭論。|故意讓嬰兒害怕，今天絕對不行。|mouse white worry
smoke|冒煙的房間|Smoke-Filled Room|1968|填問卷時，房間開始冒煙。你會去通報嗎？|獨自一人時約四分之三的人會通報。旁邊坐著兩個假裝沒事的人時，只剩約一成。|騙人說失火會嚇到人，現在要做得先過嚴格審查。|cloud grey wow bang
samaritan|趕時間的好人|Good Samaritan Study|1973|讓學生趕去演講，路上安排一個看起來不舒服的人。|有些人要講的題目正是「好心助人的故事」。影響最大的卻是趕不趕時間。|它想告訴你，沒停下來的人不一定冷漠，可能只是快遲到了。|shoe orange worry speed
rosenhan|假病人研究|Being Sane in Insane Places|1973|幾個健康的人說自己聽到聲音，住進精神科，然後表現正常，看會不會被發現。|當年震撼整個精神醫學界。後來有記者追查資料，懷疑部分內容不可靠。|欺騙醫療人員，還佔用病床。|mask white shy
cats|貓的迷籠|Thorndike Puzzle Box|1898|把貓放進籠子，看牠多久找到打開門的機關。|貓沒有突然頓悟，時間是一次一次慢慢變短的。桑代克由此提出效果律。|貓不想再進去了。貓一開始就不想進去。|cat orange smug lantern
insight|黑猩猩與香蕉|Insight Learning|1917|香蕉掛得很高，旁邊放著箱子和棍子。|柯勒在特內里費島觀察到，有隻叫蘇丹的黑猩猩坐著想了一下，就把兩根棍子接起來。|動物研究現在有嚴格的照顧規定。|monkey brown wow bulbon blocks
seligdog|習得無助|Learned Helplessness|1967|動物遇到躲不掉的電擊後，後來就算能逃，也不再嘗試。|五十年後原作者改寫了解釋：被動可能是預設反應，需要學會的是「我可以控制」。|讓動物受苦的設計，今天會受到很嚴格的限制。|dog blue worry cloudrain
sherif|會動的光點|Autokinetic Effect|1935|在全黑的房間看一個光點，它好像會動。說說它動了多遠？|光點其實沒動。一起回答的人，答案會越來越像。|這件可以自己試，找個安全的暗處就行。|star dark dizzy
triplett|釣魚線捲輪|Triplett's Reels|1898|讓孩子轉捲輪，有時自己轉，有時跟別人一起轉。|崔普立特本來是從自行車比賽發現，有人一起騎好像比較快。|這常被稱為最早的社會心理學實驗之一。捲輪已經退休。|machine red grin speed
ringelmann|越多人越不用力|Ringelmann Effect|1913|量一群人拔河時，每個人平均出多少力。|人越多，每個人平均出的力越少。原因包括配合不好，還有偷懶。|不需要實驗室。下次分組報告就能觀察。|rope brown smug
hawthorne|霍桑工廠研究|Hawthorne Studies|1924–1932|研究工廠的燈光和休息時間，會怎麼影響工作產量。|流傳的故事是「被關心就會進步」。後來重看資料，發現當年的證據沒有那麼漂亮。|故事比數據有名，這本身就值得展出。|bulb yellow worry chartl
bridge|吊橋研究|Capilano Bridge Study|1974|在高高的吊橋和穩固的橋上訪問路人，看誰事後會打電話給訪員。|走吊橋的人比較常打電話。解釋是：心跳很快時，人可能把緊張當成心動。|原研究規模不大，走哪座橋也不是隨機分配。告白仍然建議在平地。|heart red dizzy path
blueeyes|藍眼褐眼練習|Blue Eyes, Brown Eyes|1968|小學老師艾略特用眼睛顏色分組，讓孩子輪流體驗被歧視。|一天之內，被說成比較差的那組，連作業表現都變差了。|它是課堂活動，可能造成難受的經驗，不能隨便模仿。|eye brown worry
minimal|最小團體實驗|Minimal Group Paradigm|1970 年代初|用很無聊的理由分組，例如你比較喜歡哪位畫家，再請你分配獎金。|就算不認識同組的人，大家還是會偏心自己那組。|本店的紅隊藍隊就是這樣開始的。|monkey red smug flag
lostletter|撿到一封信|Lost Letter Technique|1965|把貼好郵票的信故意丟在路上，看哪些會被撿去寄。|收件人的名稱會影響寄出率，不必問任何人，就能看出大家的態度。|郵差已經很忙了。|envelope white shy footprints
smallworld|六度分隔|Small World Study|1967|請人透過認識的人，把信一手一手傳給陌生人。|成功送到的信，中間大約經過五六個人。不過很多信半路就失蹤了。|現在你按一下就能找到對方，比較沒有懸念。|envelope sky happy path
splitbrain|裂腦研究|Split-Brain Research|1960 年代|有些病人為了治療癲癇，切開連接左右腦的神經。研究者分別對兩邊提問。|左手挑了一樣東西，負責說話的左腦不知道原因，卻會立刻編一個理由。|斯佩里在 1981 年因相關研究得到諾貝爾獎。|brain pink dizzy
hm|病人 H.M.|Patient H.M.|1953 年手術|動完腦部手術後，他很難再記住新發生的事。|他每天練習看著鏡子描星星，每天都說沒做過，手卻越描越好。|他匿名幫助了科學界五十多年，過世後本名才公開。|mirror sky calm stars
mirrorself|鏡子裡的紅點|Mirror Test|1970|趁動物不注意，在臉上點一個記號，看牠照鏡子時會不會摸自己。|黑猩猩會。後來也有大象、海豚、喜鵲的報告，結果仍有討論。|狗比較靠鼻子認識世界，用鏡子考牠不太公平。|monkey brown wow mirrorl
sally|莎莉與安|Sally-Anne Test|1985|莎莉把球放進籃子後離開，安把球移到盒子裡。莎莉回來會去哪裡找？|很多四歲以下的孩子會說盒子，因為他們自己知道球在那裡。|這是研究工具，不能拿來自行判斷孩子的發展。|box green shy magnify
monkeygrape|葡萄與小黃瓜|Monkeys Reject Unequal Pay|2003|兩隻猴子做一樣的事，一隻拿到葡萄，一隻只拿到小黃瓜。|拿到小黃瓜的那隻，有時會把小黃瓜丟回去。|後續研究對原因有不同看法。小黃瓜是無辜的。|monkey green worry
doorstudy|換了一個人問路|The Door Study|1998|有人向你問路，中間一塊門板經過，問路的人就換成另一個人。|大約一半的人沒發現，還繼續熱心地指路。|本店實驗區的「消失的東西」是同一個家族的題目。|door blue shy maskl
jam|果醬攤|The Jam Study|2000|超市試吃攤有時擺二十四種果醬，有時只擺六種。|種類多的攤位比較吸引人，種類少的賣得比較好。後來的研究發現，這個效果不一定每次都出現。|想重做要準備很多吐司。|jar red dizzy`,
odd: `
mesmer|動物磁性|Animal Magnetism|1780 年代|梅斯梅爾說人體有一種磁性流體，調整它就能治病。|1784 年法國請富蘭克林等人調查，他們矇住病人的眼睛來測試，效果就不見了。|矇眼測試的精神留下來了，磁性流體沒有。|magnet red dizzy
mozart|莫札特效應|Mozart Effect|1993|大學生聽完莫札特，空間題短暫做得比較好。|新聞傳成「聽莫札特會變聰明」，美國喬治亞州還編預算送音樂給新生兒。|後來發現效果很小，聽喜歡的東西、心情變好也有類似結果。|mic violet calm notes
tenpercent|大腦只用了 10%|The Ten Percent Myth|20 世紀流傳|這句話常被掛在愛因斯坦名下，但沒有可靠出處。|腦部影像顯示，一天下來幾乎所有區域都有事做，連睡覺時也是。|剩下的 90% 沒有在休息，它們正在幫你讀這行字。|brain pink sleepy nightcap
leftright|左腦人與右腦人|Left-Brained or Right-Brained|1970 年代起流行|說理性的人用左腦，有創意的人用右腦。|有些功能確實偏一邊，例如語言常在左側。但人不會因此分成兩種。|做數學和畫畫時，你的兩邊都在上班。|brain violet cool
pendulum|會回答問題的擺錘|Chevreul Pendulum|19 世紀|拿著線吊一個小重物，心裡想著轉圈，它真的就開始轉。|讓它動的是你自己幾乎沒感覺的小動作，這叫念動現象。|這件可以自己玩。只是別拿它決定志願。|drop aqua dizzy
horoscope|星座與個性|Astrology and Personality|古代至今|用出生時太陽的位置描述個性。|1985 年有一項雙盲測試，請占星師把星盤配對到正確的人，結果和亂猜差不多。|當聊天開場很好用，當作決定就請三思。|star violet smug stars
physiog|看臉識人|Physiognomy|19 世紀盛行|相信五官可以看出性格，甚至看出誰會犯罪。|我們看到臉的瞬間確實會自動產生印象，彼此還常意見一致。意見一致不代表正確。|它曾被用來替歧視找藉口，所以放在這裡提醒大家。|mask peach worry
facilitated|輔助打字的手|Facilitated Communication|1990 年代|由協助者扶著手，幫助不能說話的人打字。|讓兩人看到不同的圖時，打出來的往往是協助者看到的那張。協助者自己並不知道。|多個專業學會反對使用。好意也需要檢驗。|hand peach worry
subliminal|看不見的爆米花廣告|Subliminal Advertising Hoax|1957|維克里宣稱，在電影裡閃過極短的字幕，爆米花就會賣得更好。|後來他承認資料不可靠，那場實驗很可能沒有好好做過。|故事比更正跑得快，到現在還有人相信。|tv dark smug sparkle
learnstyle|學習風格|Learning Styles|1970 年代起流行|說有人是視覺型、有人是聽覺型，要用適合的方式教。|人確實有偏好，但研究很少發現「照類型教」會學得比較好。|重點是內容適合用什麼方式呈現。地圖還是用看的比較好。|ear teal worry books
orgone|奧根箱|Orgone Accumulator|1940 年代|賴希說坐進這個木箱，可以吸收一種宇宙能量。|美國政府後來禁止他販售，相關刊物也被下令銷毀。|箱子還在，能量沒有找到。|box brown sleepy sparkle
trepan|頭骨上的洞|Trepanation|史前時代|很多地方都挖到被鑽了洞的古代頭骨。|有些洞的邊緣已經長好，表示那個人術後還活了一段時間。|為什麼要鑽，沒有人寫下來，學者只能推測。|head white dizzy
humors|四種體液|The Four Humors|古希臘羅馬|相信血液、黏液、黃膽汁、黑膽汁的比例決定健康和脾氣。|體液說已經淘汰，但英文裡形容冷靜或憂鬱的詞，還留著它的痕跡。|它教過好幾百年的醫生，最後還是輸給證據。|bottle red dizzy
lunar|滿月讓人怪怪的|Lunar Effect|古代至今|相信滿月時意外、失眠、怪事都會變多。|許多大型統計找不到穩定的關聯。我們只是比較記得滿月時的怪事。|平常日子的怪事也很多，只是沒有好看的背景。|moon yellow smug
goldfish|金魚只有三秒記憶|The Goldfish Myth|現代傳說|這句話到處都有人說，但沒有研究支持。|訓練過的魚可以把學到的事記住好幾個月。|金魚已經知道你這樣說牠了。|fish orange worry thought`,
effect: `
bystander|旁觀者效應|Bystander Effect|1968|在場的人越多，每個人越覺得「應該有人會去幫忙」。|這個研究起於紐約一則命案新聞。後來發現當年報導誇大了，但現象本身在實驗裡反覆出現。|需要幫忙時指定一個人：「穿藍外套的那位，請幫我打電話。」|penguin blue shy
halo|月暈效應|Halo Effect|1920|對一個人的某一點印象很好，就覺得他其他方面也很好。|桑代克發現，軍官替士兵打分數時，體格好的人連性格都被打得比較高。|字很漂亮的考卷，作文分數可能也跟著漂亮。|moon yellow happy halo
spotlight|聚光燈效應|Spotlight Effect|2000|我們以為別人都在注意自己，其實沒有那麼多人在看。|實驗請學生穿很尷尬的 T 恤走進教室。他們猜一半的人會注意到，實際大約四分之一。|跌倒的時候想一下：大家也正在擔心自己的瀏海。|bulb yellow shy
dunning|鄧寧－克魯格效應|Dunning-Kruger Effect|1999|表現較差的人，常會高估自己的表現。|論文開頭提到一個臉上塗檸檬汁去搶銀行的人，他以為監視器拍不到他。|剛學會一件事時最有把握，這時候最適合再問一次。|mirror orange smug crown
barnumfx|巴納姆效應|Barnum Effect|1949|很籠統的描述，看起來卻像專門寫給你的。|佛瑞發給全班一樣的「個人分析」，平均得到 4.26 分，滿分 5 分。|本店的「超準靈魂掃描機」就是用這招。|portrait violet smug
placebo|安慰劑效應|Placebo Effect|18 世紀起有記載|吃下沒有藥效的糖片，有些人的症狀還是會減輕。|就算告訴病人這是安慰劑，有些研究仍發現主觀感受會改善。|它能影響感受，治不好感染或骨折。該看醫生還是要看。|icecream white wow sparkle
nocebo|反安慰劑效應|Nocebo Effect|1961 年命名|預期自己會不舒服，就真的覺得不舒服。|讀完藥袋上的副作用，有些人會開始覺得頭有點痛。|搜尋症狀到半夜的人，都很熟悉這位。|ghost grey worry cloudrain
anchoring|定錨效應|Anchoring|1974|先看到的數字，會把你後來的估計拉過去。|康納曼與特沃斯基請人轉一個動過手腳的輪盤，連那個無關的數字也會影響答案。|標價上被劃掉的原價，就是一個船錨。|boat blue smug wires
framing|框架效應|Framing Effect|1981|同一件事換一種說法，選擇就會改變。|「九成存活率」和「一成死亡率」是同一個數字，聽起來卻像兩種手術。|看到百分比時，自己把另外一半也算出來。|portrait yellow happy
confirm|確認偏誤|Confirmation Bias|1960 年代起研究|我們比較會注意支持自己想法的證據，漏掉反對的。|華生讓人猜數列規則，多數人只測試會對的例子，很少故意試錯的。|覺得某人討厭你時，試著找三個相反的證據。|magnifier green smug
hindsight|後見之明偏誤|Hindsight Bias|1975|知道結果以後，覺得自己早就猜到了。|研究者請人事後回想自己當初的預測，大家會不知不覺把它改得比較準。|「我就知道」這句話，請在事情發生前說。|bird teal smug
sunkcost|沉沒成本謬誤|Sunk Cost Fallacy|1985 年經典研究|因為已經花了錢或時間，捨不得停下來。|實驗裡，付全票的人比拿到折扣的人更常去看戲，雖然看的是同一齣。|電影難看就可以走。票錢兩種情況都回不來。|boat brown worry coins
endowment|稟賦效應|Endowment Effect|1980|東西一變成自己的，就覺得它比較值錢。|拿到馬克杯的學生，開的賣價大約是別人願意付的兩倍。|這可以解釋你的衣櫃為什麼關不起來。|cup red shy hearts
ikea|自己做的比較香|IKEA Effect|2012|自己動手組裝的東西，會覺得特別有價值。|受試者折的紙鶴歪歪扭扭，出價卻接近專家折的。|讓別人參與，他們會更珍惜成果。分組報告也適用。|chair yellow smug wires
mereexp|單純曝光效應|Mere Exposure Effect|1968|看過很多次的東西，會越來越順眼。|扎瓊克用大家看不懂的符號做實驗，出現越多次的越受喜歡。|那首很煩的歌，聽到第二十次你就會唱了。|radio pink happy notes
zeigarnik|蔡加尼克效應|Zeigarnik Effect|1927|沒做完的事，比做完的事更容易留在心裡。|故事從咖啡館說起：服務生記得還沒結帳的單，結完就忘。後來的重複研究結果並不一致。|連續劇總停在最關鍵的地方，就是想讓你記著。|paper sky worry thought
serial|序列位置效應|Serial Position Effect|1962 年經典研究|記一串東西時，開頭和結尾記得最好，中間最容易不見。|過三十秒再問，結尾的優勢會消失，開頭的還在。|報告的重點放開頭和結尾。中間放笑話。|train red happy
cocktail|雞尾酒會效應|Cocktail Party Effect|1953|在吵鬧的地方，你能專心聽一個人說話。|就算沒在聽別桌，有人說到你的名字，你還是可能突然抬頭。|戴耳機寫功課時，歌詞和課文正在搶同一條通道。|ear pink wow notes
spacing|間隔效應|Spacing Effect|1885|同樣的時間，分成幾天讀比一次讀完記得久。|這是心理學裡最穩定的發現之一，也是最少人照做的之一。|今天讀二十分鐘，後天再讀二十分鐘。|hourglass teal calm path
testing|測驗效應|Testing Effect|2006 年經典研究|自己考自己，比一直重看更能記住。|重看的人當下比較有信心，一週後卻是考過自己的人記得多。|闔上課本，說出剛才讀了什麼。說不出來的就是要再看的。|pencil yellow grin bulbon
aloud|唸出聲來|Production Effect|2010 年命名|把字唸出聲，比默默看過更容易記得。|關鍵在於它跟別的字不一樣。全部都大聲唸，優勢就變小。|只唸重點。圖書館請用嘴型。|radio teal grin notes
restorff|孤立效應|Von Restorff Effect|1933|一堆相似的東西裡，特別不一樣的那個最好記。|一串黑字裡有一個紅字，你會記得紅的那個。|整頁都畫螢光筆，就等於沒畫。|apple red wow sparkle
peakend|峰終定律|Peak-End Rule|1993|回憶一段經驗時，最強烈的一刻和結尾特別有份量。|有實驗讓人把手泡進冰水，結尾稍微回溫的那次時間更長，大家反而比較願意再做一次。|旅行的最後一天，留給最好吃的那家店。|mountain sky happy flag
planning|規劃謬誤|Planning Fallacy|1979 年提出|估計自己多久能完成時，總是太樂觀。|請學生預估論文完成日，再估一個最糟的情況。多數人連最糟的日期都沒趕上。|想好時間以後，看看上次實際花了多久。|clock red dizzy scroll
falsecons|錯誤共識效應|False Consensus Effect|1977|以為大部分人的想法都跟自己一樣。|研究者問學生願不願意掛著廣告牌走校園。願意和不願意的人，都覺得多數人會跟自己一樣選。|「大家都這樣覺得」，先問一下是哪個大家。|flower yellow smug
fundattr|基本歸因謬誤|Fundamental Attribution Error|1977 年命名|解釋別人的行為時，太快怪個性，忘了看情境。|別人遲到是懶散，自己遲到是塞車。|下次先問：他是不是遇到什麼事了？|car red worry
selfserve|自利偏誤|Self-Serving Bias|1970 年代起研究|成功是因為我厲害，失敗是因為運氣不好。|團隊裡每個人估計自己的貢獻，加起來常常超過百分之百。|考好時也謝謝運氣，考差時也看看方法。|trophy yellow smug
reactance|心理抗拒|Reactance|1966|越被禁止，越想去做。|告訴孩子某個玩具不能玩，那個玩具就突然變得很迷人。|想讓人做事，給兩個選項比下一道命令有用。|lock red smug
footdoor|得寸進尺法|Foot-in-the-Door|1966|先答應一個小請求，後來就比較容易答應大的。|先在窗上貼小貼紙的居民，後來更願意在院子裡立一塊又大又醜的牌子。|「可以幫我一個小忙嗎」後面，通常還有一個忙。|door green shy footprints
doorface|以退為進法|Door-in-the-Face|1975|先提一個很誇張的要求，被拒絕後再提比較小的。|因為對方好像讓步了，我們也覺得應該讓一步。|想養狗的人，都是先說想養馬的。|door orange wow
decoy|誘餌效應|Decoy Effect|1982|多放一個沒人會選的選項，旁邊那個就突然變划算。|小杯 50、中杯 85、大杯 90，中杯的工作就是讓你買大杯。|買東西前，把看起來最笨的選項遮起來再想一次。|cup brown smug coins
tiptongue|舌尖現象|Tip of the Tongue|1966|明明知道那個詞，就是說不出來，它卡在嘴邊。|說不出來時，人們常能講對第一個音，或知道有幾個音節。|先去做別的事，它會在你洗澡時自己出現。|monster pink worry thought`,
sense: `
mullerl|繆氏錯覺|Müller-Lyer Illusion|1889|兩條一樣長的線，箭頭朝外和朝內，看起來長度不同。|就算量過、知道答案，下一眼看還是覺得不一樣長。|本店實驗區的「哪條線比較長」可以量出你被騙多少。|ruler yellow dizzy
ponzo|龐氏錯覺|Ponzo Illusion|1911|兩條一樣長的橫線畫在鐵軌上，遠的那條看起來比較長。|大腦以為它在遠處，所以自動幫它放大。|畫一個向上收窄的梯子，再加兩條等長的橫線。|train grey wow path
ebbill|艾賓浩斯錯覺|Ebbinghaus Illusion|19 世紀末|同一個圓，被大圓包圍就變小，被小圓包圍就變大。|有些研究發現，伸手去拿時手指張開的大小比較不受騙。|用十元硬幣和一元硬幣排排看。|coin yellow wow coins
hermann|赫曼方格|Hermann Grid|1870|黑色方塊之間的白色路口，會閃過灰色的點。|你一盯著它，它就不見了，只在眼角出現。|畫一張黑格子紙，中間留白色的路。|window dark dizzy
kanizsa|卡尼薩三角形|Kanizsa Triangle|1955|三個缺角的圓，中間浮出一個根本沒畫的白色三角形。|多數人還會覺得那個三角形比背景更亮。|剪三個像缺一片披薩的圓，缺口朝內擺好。|puzzle orange wow qmark
necker|內克方塊|Necker Cube|1832|一個只畫線的立方體，看久了前後會突然翻過來。|圖完全沒變，變的是大腦選擇的解釋。|畫兩個錯開的正方形，把角連起來，盯三十秒。|box aqua dizzy
rubin|魯賓之杯|Rubin's Vase|1915|看中間是一個花瓶，看兩邊是兩張臉。|你沒辦法同時把兩種都當主角，大腦一次只選一個。|數數看一分鐘內它換了幾次。|trophy white wow
duckrabbit|鴨兔圖|Duck-Rabbit|1892|同一個圖案，看左邊是鴨嘴，看右邊是兔耳朵。|它最早登在德國的幽默雜誌，後來被心理學家和哲學家借走。|問三個朋友第一眼看到什麼，不要先提示。|rabbit yellow smug
checker|棋盤陰影錯覺|Checker Shadow Illusion|1995|棋盤上兩格顏色看起來一深一淺，其實是同一種灰。|大腦自動扣掉影子的影響，在生活裡很有用，在這張圖上就露餡。|用紙挖兩個洞蓋上去，只露出那兩格。|dice grey dizzy
cafewall|咖啡牆錯覺|Café Wall Illusion|1970 年代|黑白磚塊錯開排列，平行的線看起來歪歪斜斜。|名字來自英國布里斯托一家咖啡館外牆的磁磚。|拿尺比一下線，再把尺拿開，它又歪回去了。|cup brown dizzy blocks
zollner|佐爾納錯覺|Zöllner Illusion|1860|平行線加上許多短斜線，就變得不平行。|佐爾納是天文學家，據說是從布料花樣注意到的。|畫三條平行線，再各加上方向不同的短斜線。|sock blue dizzy
hering|赫林錯覺|Hering Illusion|1861|兩條直線放在放射線上，看起來往外彎。|有一種解釋是，放射線讓大腦覺得自己正在往前移動。|畫一個太陽般的放射圖，再用尺畫兩條直線。|sun orange dizzy
poggen|波根多夫錯覺|Poggendorff Illusion|1860|一條斜線被長方形擋住，兩端看起來接不起來。|波根多夫是從佐爾納寄給他的圖裡發現這件事的。|畫斜線，中間用便利貼遮住，猜猜它從哪裡出來。|ruler green worry scroll
ames|艾姆斯房間|Ames Room|1946|一個歪斜的房間，從小洞看卻很正常，裡面的人走著走著就變大。|大腦寧可相信人會變大，也不願相信房間是歪的。|需要木工。看影片比較快。|house pink dizzy magnify
moonill|月亮錯覺|Moon Illusion|古代就有記載|月亮剛升起時看起來特別大。|拍照量一量，大小幾乎沒變。兩千年來大家提出很多解釋，還沒有完全定案。|捲起一張紙當望遠鏡看月亮，它常會變回平常大小。|moon yellow grin
rotsnake|旋轉蛇|Rotating Snakes|2003|印在紙上的圓圈圖案，看起來會自己轉動。|設計者北岡明佳是日本心理學家。大約有少數人看不到它動。|盯住一個點，轉動會停下來。眼睛一動，它又開始了。|snail green dizzy
motionafter|瀑布錯覺|Motion Aftereffect|古希臘就有記載|盯著瀑布一陣子，再看旁邊的石頭，石頭好像往上飄。|負責「往下」的神經細胞累了，「往上」的那組就暫時領先。|看片尾字幕往上跑一分鐘，再看牆壁。|drop blue dizzy speed
afterimage|殘像|Afterimage|很早就有記載|盯著紅色看久了，再看白牆，會出現藍綠色的影子。|這支持了「顏色成對作業」的理論：紅配綠，藍配黃。|盯著一個鮮豔的圖案三十秒，再看白紙。|bulb red dizzy
blindspot|盲點|Blind Spot|1660 年代發現|視神經離開眼睛的地方沒有感光細胞，你看不到那一小塊。|你平常不會發現，因為大腦會用旁邊的畫面把洞補起來。|紙上畫一個叉、右邊十公分畫一個點。閉左眼盯著叉，慢慢靠近。|eye blue wow
mcgurk|麥格克效應|McGurk Effect|1976|嘴型說「嘎」，聲音放「吧」，很多人聽到「搭」。|閉上眼睛就會聽到正確的聲音。這是他們做研究時意外發現的。|視訊延遲時特別難聽懂，就是因為嘴型對不上。|monster red wow phonehand
rubberhand|橡膠手錯覺|Rubber Hand Illusion|1998|把自己的手藏起來，看著假手和真手同時被刷，會覺得假手是自己的。|這時如果作勢敲假手，很多人會嚇得縮手。|需要一隻塞滿的手套、兩支刷子，和一個信得過的朋友。|hand pink wow wires
shepard|永遠往上的音階|Shepard Tone|1964|聽起來一直升高的聲音，其實原地繞圈。|它像理髮廳門口的旋轉燈，永遠在往上，永遠沒有到。|很多緊張的電影配樂會用這招，下次看片可以留意。|stairs violet dizzy notes
sizeweight|大小重量錯覺|Size-Weight Illusion|1891|一樣重的兩個東西，小的那個拿起來感覺比較重。|就算你知道它們一樣重，手還是覺得不一樣。|在大小兩個盒子裡裝一樣重的東西，請朋友比比看。|scale brown wow
cutrabbit|皮膚上的兔子|Cutaneous Rabbit|1972|在手腕和手肘快速輕點，會覺得有東西一路跳過去。|中間根本沒有被碰到，大腦自己補上了路線。|請朋友試試，節奏要快而且平均。|rabbit white wow footprints
thatcher|倒過來的臉|Thatcher Effect|1980|把照片裡的眼睛和嘴巴上下顛倒，整張臉倒著看時幾乎沒問題。|一轉正就嚇一跳。大腦很會看正的臉，倒的就不太行。|找一張自己的照片，倒著看，猜猜哪裡怪。|mask yellow dizzy
pareidolia|到處都是臉|Pareidolia|古代至今|插座、汽車車頭、烤吐司，看起來都有表情。|大腦的策略是寧可看錯，也不要漏掉一張臉。|今天回家的路上，找三張躲起來的臉。|bread orange wow
dress|那件洋裝|The Dress|2015|同一張照片，有人看到藍黑，有人看到白金。|大腦對光線的猜測不同，答案就不同。實際的洋裝是藍黑色。|你看到的世界，已經先被調過色了。|umbrella blue wow sparkle
stroopm|會打架的字|Stroop Effect|1935|用藍色墨水寫「紅」，請你說出墨水的顏色。|認字太熟練，想不讀都不行。|本店實驗區有完整版可以玩。|crayon blue dizzy bang`,
people: `
wundt|馮特|Wilhelm Wundt|1832–1920|1879 年在德國萊比錫設立心理學實驗室，常被當成現代心理學的起點。|他一生寫的字據估計超過五萬頁，讀完比寫完還難。|好奇可以量化，但量之前要先想清楚在量什麼。|head brown calm glasses books
james|威廉・詹姆斯|William James|1842–1910|美國心理學之父，寫了厚厚的《心理學原理》。|這本書原本說好兩年交稿，他寫了十二年。|「意識流」這個說法就是他帶起來的。你的腦袋現在也在流。|book green sleepy glasses
freud|佛洛伊德|Sigmund Freud|1856–1939|創立精神分析，認為很多心事藏在意識底下。|他的許多主張缺乏證據，但談話可以幫助人這個想法，影響至今。|理論可以被推翻，還是能打開一扇門。|sofa red sleepy thought
jung|榮格|Carl Jung|1875–1961|提出內向與外向、集體潛意識等想法。|他和佛洛伊德初次見面，據說聊了十三個小時。後來兩人絕交。|內向和外向是一條線，他自己也說沒有純粹的內向人。|moon blue calm stars
adler|阿德勒|Alfred Adler|1870–1937|強調人想克服自卑，也需要歸屬感。|他小時候體弱多病，後來把「補償」變成理論的重要部分。|覺得自己不夠好的感覺，也可以推著人往前走。|stairs teal happy
pavlovp|巴夫洛夫|Ivan Pavlov|1849–1936|研究狗的消化，意外發現了制約學習。|他拿諾貝爾獎是因為消化研究，後來最有名的卻是流口水。|意外的結果先別丟掉。|dog white happy bell
watson|華生|John B. Watson|1878–1958|主張心理學只該研究看得見的行為。|離開學校後他去做廣告，把心理學用來賣東西。|說得太絕對的理論，通常會被後來的人補回來。|radio red tongue bang
skinnerp|史金納|B. F. Skinner|1904–1990|研究獎賞怎麼塑造行為。|二戰時他真的訓練過鴿子來引導飛彈。計畫很認真，軍方沒有採用。|想養成習慣，讓好事緊跟在行動後面。|pigeon grey smug bell
piaget|皮亞傑|Jean Piaget|1896–1980|觀察孩子怎麼思考，提出認知發展階段。|他十歲左右就發表過一篇關於白麻雀的短文。|孩子的錯誤答案，常常有自己的道理。|bird white calm magnify
vygotsky|維高斯基|Lev Vygotsky|1896–1934|主張思考是在跟別人互動中長出來的。|他三十七歲就過世，著作在西方晚了幾十年才流行。|差一點點就會的事，最適合找人陪你練。|stairs green happy bookhand
maslow|馬斯洛|Abraham Maslow|1908–1970|提出需求層次，從吃飽到自我實現。|那個有名的金字塔，並不是他自己畫的。|需求不用排隊。肚子餓的人也會需要朋友。|castle yellow happy
rogers|羅傑斯|Carl Rogers|1902–1987|認為真誠、同理和接納，能讓人自己長大。|他是最早把諮商過程錄音下來研究的人之一。|聽完再說話。中間那兩秒很值錢。|ear peach calm hearts
bandura|班度拉|Albert Bandura|1925–2021|研究觀察學習，也提出自我效能。|他在加拿大一個小鎮長大，中學只有兩位老師，很多東西要自己學。|看見跟自己很像的人做到了，信心會變多。|ball red happy
ebbing|艾賓浩斯|Hermann Ebbinghaus|1850–1909|拿自己當受試者，背了無數沒意義的音節來研究記憶。|他說心理學「有很長的過去，但只有短短的歷史」。|想知道自己怎麼忘的，先從記錄開始。|brain sky dizzy scroll
binetp|比奈|Alfred Binet|1857–1911|設計出第一套實用的智力測驗，想找出需要幫助的孩子。|他反對把分數當成一輩子不變的東西。別人後來沒有聽話。|測驗的用途，比分數更重要。|ruler red worry
calkins|卡爾金斯|Mary Whiton Calkins|1863–1930|發明配對聯想的研究方法，也是美國心理學會第一位女性會長。|她完成了哈佛博士的所有要求，學校因為她是女性而不給學位。|她後來也拒絕了替代的學位。有些紙沒有拿到，成就還是在。|book violet happy gradcap
washburn|沃什伯恩|Margaret Floy Washburn|1871–1939|第一位正式獲得心理學博士的女性，研究動物的心智。|她的《動物的心智》是這個領域很早的重要教科書。|想知道動物在想什麼，先別急著把牠當成人。|cat grey calm bookhand
annafreud|安娜・佛洛伊德|Anna Freud|1895–1982|發展兒童精神分析，也整理了各種防衛機制。|二戰時她在倫敦開設托兒所，照顧和家人分開的孩子。|「我才沒有生氣」，有時就是一種防衛。|key pink calm shield
bowlby|鮑比|John Bowlby|1907–1990|提出依附理論，說明孩子為什麼需要穩定的照顧者。|他從動物的行為研究得到很多靈感，例如跟著媽媽走的小鵝。|有地方可以回去，才敢走遠。|house peach calm hearts
ainsworth|安斯沃思|Mary Ainsworth|1913–1999|設計「陌生情境」，觀察幼兒和照顧者分開又重聚的反應。|她先在烏干達觀察家庭，很多想法是從那裡開始的。|重聚時的反應，比分開時哭不哭更有訊息。|bear brown happy hearts
eriksonp|艾瑞克森|Erik Erikson|1902–1994|提出人生八個階段，每個階段都有要面對的課題。|「認同危機」是他提的。他自己後來也替自己換了新的姓。|找不到自己是誰，可能是正在找，不是壞掉。|compass orange dizzy path
lewin|勒溫|Kurt Lewin|1890–1947|研究團體與情境，提出行為來自人和環境的共同作用。|他有一句名言：沒有什麼比一個好理論更實用。|想改變習慣，先改變房間的擺設。|magnet blue happy sparkle
wertheimer|魏泰默|Max Wertheimer|1880–1943|完形心理學的創始人之一，研究我們怎麼把零件看成整體。|據說他在火車上看到燈光閃爍而有了靈感，提早下車買了一個玩具來做實驗。|兩盞燈輪流亮，你會看到一盞燈在跑。電影也是這樣動起來的。|train yellow wow bulbon
loftusp|羅芙托斯|Elizabeth Loftus|1944 年生|研究記憶怎麼被問題和暗示改寫。|她曾讓部分受試者「想起」小時候在商場走失，那件事其實沒有發生過。|很清楚的回憶，也值得留一點空間給「我可能記錯」。|puzzle pink dizzy maskl
kahneman|康納曼|Daniel Kahneman|1934–2024|研究人怎麼做判斷，讓心理學走進經濟學。|他是心理學家，2002 年得到諾貝爾經濟學獎，還說自己沒修過經濟學的課。|答案來得太快的時候，慢一點。|scale yellow calm glasses
miller|米勒|George A. Miller|1920–2012|寫下「神奇的數字七，加減二」，談人一次能記多少。|後來的研究認為，不靠技巧時比較接近四組。|電話號碼要分段，就是在幫腦袋打包。|dice blue happy
milner|米爾納|Brenda Milner|1918 年生|研究病人 H.M.，發現記憶不只一種。|她過了一百歲還在關心研究。|忘記經過，不代表身體沒有學會。|brain violet happy glasses
clark|瑪米・克拉克|Mamie Phipps Clark|1917–1983|和丈夫用娃娃研究種族隔離對孩子的影響。|這些研究在 1954 年美國最高法院判決學校隔離違憲時被引用。|研究可以走出實驗室，改變一間教室。|gift peach happy bow
horney|荷妮|Karen Horney|1885–1952|挑戰佛洛伊德對女性的看法，重視文化和關係的影響。|她談過「應該的暴政」，就是心裡一直說「我應該」的那個聲音。|把一個「我應該」換成「我想要」，聽聽看差在哪裡。|bird red cool cape
frankl|弗蘭克|Viktor Frankl|1905–1997|從集中營生還的精神科醫師，創立意義治療。|他的《活出意義來》初稿只用了大約九天口述完成。|有時候問題不在怎麼變快樂，在於為了什麼。|lamp yellow calm stars
beck|貝克|Aaron Beck|1921–2021|發展認知治療，教人檢查自己的想法。|他原本想證明精神分析對憂鬱的解釋，結果資料不支持，他就換了方向。|想法是猜測，可以拿證據來對。|magnifier sky calm bookhand
gibson|愛蓮諾・吉布森|Eleanor J. Gibson|1910–2002|用視覺懸崖研究嬰兒的深度知覺。|據說靈感和一次帶孩子去大峽谷的經驗有關。|好的研究題目，可能就在你緊張的那一刻。|mountain orange wow`,
tool: `
chronoscope|希普計時器|Hipp Chronoscope|19 世紀|能量到千分之一秒的精密時鐘，用來測反應時間。|早期心理學實驗室幾乎都想要一台，它就像當年的超級電腦。|現在你的手機就能量個大概，本店也有反應時間實驗。|clock yellow smug wires
tachisto|速示器|Tachistoscope|19 世紀|讓圖片或文字只出現一瞬間的機器。|二戰時有人用它訓練士兵，快速辨認飛機的輪廓。|被電腦螢幕取代，閃一下就退休了。|camera dark wow sparkle
kymograph|記紋鼓|Kymograph|1840 年代|一個慢慢轉動的滾筒，把呼吸或心跳畫成波浪線。|早期的紙要先用煙燻黑，讓細針刮出白線，換紙時手會很黑。|現在的醫療螢幕上，還是那條波浪線。|machine brown calm hearts
metronome|節拍器|Metronome|1815 年取得專利|音樂家的工具，也被用在制約學習和時間知覺的實驗。|大家都說巴夫洛夫用鈴鐺，其實他也用過節拍器。|仍在鋼琴上面努力工作。|hourglass brown calm notes
eeg|腦波儀|Electroencephalograph|1924|漢斯・柏格第一次記錄到人類的腦波。|他想找的其實是心電感應的證據。沒有找到，卻找到了腦波。|到今天仍是研究睡眠和癲癇的重要工具。|brain blue calm wires
fmri|功能性磁振造影|fMRI|1990 年代初|從血氧變化推估腦的哪一區比較忙。|有研究者掃描一條死掉的鮭魚，分析沒做好時竟也出現「腦活動」。|那條魚讓大家更重視統計方法。|fish peach sleepy magnify
eyetracker|眼動儀|Eye Tracker|1900 年代初|記錄眼睛停在哪裡、停了多久。|早期的做法要在眼睛上戴一個像隱形眼鏡的裝置，連著小桿子。現在用攝影機就行。|讀字時你的眼睛其實是跳著走的，不是滑過去。|eye green cool path
galvan|皮膚電反應儀|Galvanometer|1880 年代起|緊張時手心微微出汗，皮膚導電會改變。|榮格拿它搭配字詞聯想，看哪個詞讓人心裡一跳。|它量得到激動，分不出是害怕、生氣還是想到放假。|hand orange worry wires
colorwheel|混色轉盤|Color Wheel|19 世紀|把色紙放上圓盤快速轉動，顏色就會混在一起。|科學家馬克士威也用過類似的轉盤研究色彩。|用紙板和竹筷就能做一個。|gear red dizzy speed
memdrum|記憶鼓|Memory Drum|1900 年代初|滾筒從小窗口一次露出一個詞，保證每個人看的時間一樣。|艾賓浩斯只能靠自己翻紙條，後來的人才有這台。|現在叫做投影片。|drum brown grin scroll
ratmaze|老鼠迷宮|Rat Maze|1901|讓老鼠走迷宮，研究學習。|最早的設計參考了英國漢普頓宮的樹籬迷宮，等於縮小版的皇家花園。|托爾曼由此提出，老鼠腦中也有一張地圖。|mouse white happy path
couch|診療椅|The Couch|1890 年代|佛洛伊德的病人躺著說話，他坐在後面看不到的地方。|沙發是一位病人送的，現在放在倫敦的佛洛伊德博物館。|現在多數諮商是坐著面對面聊，不用躺。|sofa red calm rug
stereoscope|立體鏡|Stereoscope|1838|左右眼各看一張略有不同的圖，畫面就變立體。|惠斯通用它證明，深度感有一部分是大腦算出來的。|虛擬實境眼鏡是它的曾孫。|magnifier violet wow
tuningfork|音叉|Tuning Fork|1711|敲一下就發出固定音高，用來研究聽覺。|它是一位小號手發明的。|物理教室和診所裡還找得到。|key grey calm notes
actigraph|睡眠手錶|Actigraph|1970 年代起|戴在手上記錄動作，推估你什麼時候睡著。|躺著不動滑手機，它也可能以為你睡了。|很多智慧手錶用的是同一個原理，看趨勢就好。|clock dark sleepy zzz
onewaymirror|單面鏡|One-Way Mirror|20 世紀|亮的那邊看到鏡子，暗的那邊看到人。|發展心理學家格塞爾蓋過一個圓頂觀察室，讓大人在外面看孩子玩。|現在觀察前必須先告知並取得同意。|mirror grey shy maskl`,
heart: `
basicemo|六種基本表情|Basic Emotions|1970 年前後|艾克曼認為，快樂、悲傷、生氣、害怕、厭惡、驚訝的表情在各地都認得出來。|他曾到巴布亞紐幾內亞，拿照片給很少接觸外界的人看。近年學者對「全世界都一樣」仍有爭論。|看懂表情是線索，問一句「你還好嗎」才是答案。|mask yellow grin maskl
jameslange|先發抖還是先害怕|James-Lange Theory|1884|主張身體先有反應，大腦再把它解讀成情緒。|詹姆斯的說法是：我們因為哭而難過，因為發抖而害怕。|緊張時先把呼吸放慢，心情有時會跟上。|bear brown wow bang
twofactor|情緒二因論|Two-Factor Theory|1962|情緒等於身體的激動，加上你給它的解釋。|實驗給人打了讓心跳加快的針，旁邊再安排一個特別開心或特別生氣的人。後來重做的結果不太一致。|上台前心跳很快，可以跟自己說「我準備好了」。|heart red wow bubble
facialfb|咬筆微笑|Facial Feedback|1988|用牙齒咬著筆，臉會做出像微笑的動作，漫畫會不會變好笑？|2016 年十七個實驗室一起重做，沒有得到原本的結果。後來的研究認為效果可能有，但很小。|笑一笑沒有壞處，但不用勉強自己笑。|pencil yellow teeth
duchenne|真心的笑|Duchenne Smile|1862|真心笑的時候，嘴角上揚，眼角也會皺起來。|法國醫師杜興用微弱的電流刺激臉部肌肉，一塊一塊研究表情。|只看眼角也會猜錯，有些人很會演。|sun yellow happy
broaden|擴展與建構|Broaden-and-Build|1998|弗雷德里克森認為，正向情緒讓人看得更寬，也慢慢累積資源。|她曾提出一個很紅的「正向比例」數字，後來被指出數學有問題，那部分已撤回。|開心的時候，適合學新東西。|flower pink happy sparkle
flow|心流|Flow|1970 年代|全心投入一件事，忘了時間，也忘了自己。|契克森米哈伊訪問過攀岩的人、下棋的人和外科醫師，大家描述的感覺很像。|難度比你的能力高一點點，最容易遇到它。|whale blue calm notes
yerkes|剛剛好的緊張|Yerkes-Dodson Law|1908|太放鬆和太緊張都不好，中間表現最好。|原本的實驗對象是跳舞小鼠，後來才被套到人身上，曲線也被畫得太整齊。|考前有一點緊張，代表身體正在幫忙。|mountain orange worry
fightflight|戰或逃|Fight or Flight|1915|遇到危險時，心跳加快、肌肉緊繃，準備打架或逃跑。|坎農發現，貓一受驚，胃就停止蠕動了。所以緊張時吃不下是有原因的。|除了打和逃，愣住不動也很常見。那不是膽小。|cat red wow speed
stressgas|壓力三階段|General Adaptation Syndrome|1936|薛利把長期壓力分成警覺、抵抗、耗竭三個階段。|據說他做實驗時常把老鼠弄掉又追著跑，反而因此注意到壓力的影響。|撐得住的時候，就該安排休息。|fire red worry
rumination|反芻思考|Rumination|1990 年代起研究|同一件煩惱在心裡嚼了又嚼，卻沒有往前走。|名字來自牛的反芻。牛這樣做有營養，我們沒有。|給煩惱十五分鐘，時間到就去動一動。|snail grey worry thought
labeling|替情緒取名字|Affect Labeling|2007 年經典研究|看到可怕的臉時，說出「這是害怕」，大腦的警報會小一點。|參加的人自己也沒想到會有用。|「我覺得很煩」可以再說細一點：是累、是委屈，還是餓？|card peach calm pen
reappraise|換一個角度看|Cognitive Reappraisal|1998 年經典研究|改變對事情的解釋，情緒也會跟著改變。|跟憋住表情比起來，重新解釋通常比較省力，也比較不會影響記憶。|他沒回訊息，可能是生氣，也可能是手機在洗衣機裡。|ball green cool glasses
gratitude|感謝清單|Counting Blessings|2003|每週寫下幾件值得感謝的事，看看心情會不會改變。|效果通常不大，但很便宜。寫太勤反而可能麻木。|寫具體一點，例如「有人幫我留了最後一個座位」。|paper pink happy hearts
exprwrite|寫下來的祕密|Expressive Writing|1986|連續幾天，每次花十五到二十分鐘寫下心裡的難受。|剛寫完心情常會更差，要過一陣子才看得到幫助，而且不是每個人都有效。|寫完可以撕掉。真的太難受時，找人陪你一起面對。|envelope violet calm pen
treadmill|快樂跑步機|Hedonic Treadmill|1971 年提出|好事和壞事過後，心情常會慢慢回到原本的附近。|有名的研究比較過樂透得主和一般人，兩邊的快樂差距比大家想的小。|新手機的開心有保存期限，跟朋友吃飯可以續訂。|shoe pink dizzy speed
awe|敬畏感|Awe|2003 年理論|看到星空、大樹、高山時，覺得自己很小、世界很大。|有研究發現，抬頭看過高大樹木的人，比較願意幫忙撿起別人掉的筆。|心裡很擠的時候，去找一個很大的東西看。|tree green wow stars
goosebump|起雞皮疙瘩|Frisson|近代研究|聽到很棒的音樂時，手臂上的毛站起來。|毛髮豎起本來是用來保暖和嚇敵人的。我們拿來聽副歌。|不是每個人都會，沒有也很正常。|radio violet wow notes
whitebear|不要想白熊|White Bear Suppression|1987|請你五分鐘內不要想到白熊。|越壓著不想，後來越容易想到。靈感來自杜斯妥也夫斯基寫過的一段話。|與其叫自己別想，不如找一件事來做。|bear white smug thought
slowbreath|慢慢吐氣|Slow Breathing|古代至今|把呼吸放慢，尤其是吐氣，身體會比較容易放鬆。|吐氣時心跳會稍微變慢，吸氣時會稍微變快。你可以摸著脈搏試試。|吸四秒、吐六秒，做五次。本店「小櫃子」有練習。|balloon sky calm`,
grow: `
conservation|高杯子矮杯子|Conservation Task|20 世紀中期|把一樣多的水倒進又高又細的杯子，問孩子哪杯比較多。|很多五歲的孩子會很肯定地說高的那杯。過幾年，他們會覺得這題很好笑。|孩子不是笨，是用另一種方式看世界。|cup sky wow puddle
objperm|躲起來就不見了|Object Permanence|1930 年代起研究|把玩具蓋起來，很小的嬰兒好像當它不存在。|所以躲貓貓對他們來說是真的魔術。後來的研究發現，嬰兒懂得可能比伸手表現出來的更早。|你忘在櫃子裡的零食，也是一種物體恆存。|ghost white shy
strange|陌生情境|Strange Situation|1970 年代|讓幼兒經歷和照顧者短暫分開再重聚，觀察他的反應。|重點在重聚的那一刻：會不會去找照顧者，能不能被安撫。|這要由受過訓練的人觀察，在家看孩子哭不哭不算數。|door peach shy giftl
imprint|跟著走的小鵝|Imprinting|1935|小鵝剛孵化時，會跟著第一個看到的會動的東西走。|勞倫茲就這樣被一群小鵝當成媽媽，還得帶牠們去游泳。|他得過諾貝爾獎，也有支持納粹的過去。了解一個人，兩件事都要知道。|bird yellow happy footprints
looktime|盯著看的嬰兒|Looking Time|1980 年代起常用|嬰兒不會說話，但看到出乎意料的事會盯得比較久。|有研究讓五個月大的嬰兒看玩偶加減，算錯時他們看比較久。|不會說，不等於不知道。|eye sky wow
motherese|跟寶寶說話的聲音|Infant-Directed Speech|1960 年代起研究|大人跟嬰兒說話時，會自動變慢、變高、拉長。|很多語言裡都有這種說話方式。大家跟小狗說話時也差不多。|寶寶通常比較喜歡聽這種聲音，不用不好意思。|rabbit pink happy hearts
babble|咿咿呀呀|Babbling|約六個月起|嬰兒開始發出「巴巴巴」這類重複的音節。|接觸手語的聾嬰兒，也會用手比出類似牙牙學語的動作。|他們在練習，你回應他們，練習就變成對話。|bird sky grin notes
walk|一小時跌十七次|Learning to Walk|2012|研究者記錄剛學走路的幼兒，平均一小時走兩千多步，跌倒約十七次。|他們跌倒後馬上爬起來，沒有人開檢討會。|學新東西時，跌倒次數多代表你走得多。|shoe yellow dizzy footprints
eightstage|人生八個關卡|Psychosocial Stages|1950|從信任到統整，每個年紀都有一個主要課題。|關卡沒有過也不會重來，後面還有補考的機會。|青少年的課題是「我是誰」，所以常換興趣是正常的。|stairs orange happy flag
heinz|海因茲的兩難|Heinz Dilemma|1950 年代末起|太太病重，藥太貴，該不該去偷藥？|柯柏格不看你答該或不該，他看你的理由。吉利根後來批評，這套標準忽略了關懷的角度。|跟意見相反的人交換理由，比爭輸贏有趣。|bottle pink worry qmark
zpd|差一點點就會|Zone of Proximal Development|1930 年代|自己還不會、有人幫忙就做得到的那塊區域。|後來的人把這種幫忙叫鷹架，會了就慢慢拆掉。|找比你厲害一點點的人當隊友。|castle orange happy blocks
parenting|四種教養方式|Parenting Styles|1960 年代起|鮑姆林德用溫暖和要求兩個角度看父母的教養方式。|她最初只分三種，後來的研究者才補成四種。|溫暖和規矩可以同時存在。|umbrella red happy hearts
imagfriend|看不見的朋友|Imaginary Companion|近代研究|很多孩子有一個只有自己看得到的朋友。|這很常見，和寂寞沒有必然關係。有些孩子說，那個朋友不太聽話。|如果有人請你讓位給空氣，請讓一下。|ghost mint happy partyhat
teenbrain|還在裝修的大腦|The Adolescent Brain|1990 年代起影像研究|負責規劃和踩煞車的前額葉，到二十多歲還在發展。|同時，跟獎賞和朋友有關的部分特別敏感，所以有朋友在旁邊時更敢冒險。|重要決定，等一個晚上再按送出。|brain orange grin blocks
selftalk|自言自語|Private Speech|1930 年代起研究|小孩邊玩邊跟自己說話，指揮自己下一步。|題目越難，他們說得越多。長大後這些話搬到心裡，偶爾還是會漏出來。|找東西時唸出它的名字，說不定真的比較快。|monster mint happy bubble
tadpole|蝌蚪人|Tadpole Drawings|約三到四歲|孩子最早畫的人，常常是一顆大頭直接長出手腳。|很多地方的孩子都會經過這一段。他們知道人有肚子，只是先畫重要的。|看畫時問「可以說給我聽嗎」，比問「這是什麼」好。|ball peach happy
parallel|各玩各的|Parallel Play|1932|帕頓觀察到，幼兒常坐在一起、玩類似的東西，卻不互動。|長大後這種活動叫做「跟朋友待在同一個房間滑手機」。|安靜地待在一起，也算陪伴。|penguin green calm blocks
crystal|越老越會的事|Crystallized Intelligence|1960 年代理論|處理新問題的速度會隨年紀變慢，累積的知識和詞彙卻能維持很久。|玩填字遊戲時，請把阿公阿嬤拉進隊伍。|每個年紀都有拿手的事。|tree brown calm glasses`
  };
  window.MUSEUM_LOOK = {};
  Object.keys(DATA).forEach(function (hall) {
    DATA[hall].trim().split('\n').forEach(function (l) {
      var c = l.split('|'), look = c[7];
      window.MUSEUM.push({ id: c[0], hall: hall, name: c[1], en: c[2], year: c[3], what: c[4], fact: c[5], why: c[6] });
      window.MUSEUM_LOOK[c[0]] = look;
    });
  });
})();
