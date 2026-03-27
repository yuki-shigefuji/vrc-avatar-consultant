/**
 * VRC Avatar Modification Consultant Logic
 */

const APP_STATE = {
    currentStep: 0,
    answers: {},
    isEditMode: false,
    steps: [
        {
            id: 'gender',
            question: 'アバターの性別の方向性を教えてください。',
            type: 'choice',
            options: ['男性', '女性', '中性 / どちらでもない', '性別を問わない']
        },
        {
            id: 'attribute',
            question: 'キャラクターのメイン属性は何ですか？',
            type: 'choice',
            options: ['天使系', '悪魔系', '和風 / 侍 / 巫女', 'SF / サイバー', 'ファンタジー / 魔法', '日常系 / カジュアル', 'VTuber風', 'メカニカル / ロボ']
        },
        {
            id: 'sub_attribute',
            question: 'より具体的なスタイルを選んでください。',
            type: 'choice',
            dependsOn: 'attribute',
            options: {
                '天使系': ['聖歌隊 / 讃美', '堕天使 / 闇堕ち', '守護騎士'],
                '悪魔系': ['サッキュバス / 淫魔', '小悪魔 / いたずら', '魔王 / 支配者'],
                '和風 / 侍 / 巫女': ['陰陽師 / 退魔', '浪人 / 剣客', '現代風和装'],
                'SF / サイバー': ['サイバーパンク / 犯罪者', 'アンドロイド / 実験体', '都市警備隊'],
                'ファンタジー / 魔法': ['魔導師 / 研究者', '冒険者 / 旅人', '精霊 / 妖精'],
                '日常系 / カジュアル': ['ストリート / サブカル', '清純 / 学生', 'ゴスロリ / クラシック'],
                'VTuber風': ['アイドル / ステージ', 'ゲーマー / 部屋着', 'バラエティ / 着ぐるみ'],
                'メカニカル / ロボ': ['重装甲 / 戦車', '人型兵器 / パイロット', '小型ドローン / 補助機']
            }
        },
        {
            id: 'silhouette',
            question: 'シルエット（体格・衣装感）のイメージはありますか？',
            type: 'choice',
            options: ['スリム / 長身', '小柄 / 低身長', 'ボリューム感重視（着太り系）', 'タイトなボディライン', 'マントや装飾で大きく見せる']
        },
        {
            id: 'personality',
            question: 'どのような性格・性質を持たせたいですか？',
            type: 'choice',
            options: ['クール / 冷静', '元気 / 明るい', 'ツンデレ', '天然 / おっとり', '知的 / ミステリアス', '狂気 / 闇落ち', '優しい / 癒やし', 'ヤンデレ']
        },
        {
            id: 'worldview',
            question: '舞台となる世界観のイメージは？',
            type: 'choice',
            options: ['異世界 / ハイファンタジー', 'サイバーパンク都市', '現代学園 / 日常', '魔王軍 / ダークサイド', '天使と悪魔の戦争', '近未来 / 宇宙']
        },
        {
            id: 'checkpoint',
            type: 'checkpoint'
        },
        {
            id: 'purpose',
            question: 'VRChatでの主な使用目的は何ですか？',
            type: 'choice',
            options: ['ひたすらかわいい', 'かっこいい / 荘厳', 'ホラー / 怖い系', 'VTuber配信・動画用', 'ロールプレイ専用', '交流・遊ぶ用']
        },
        {
            id: 'color',
            question: 'パーソナルカラー（メインの色）を決めましょう。',
            type: 'choice',
            options: ['ホワイト / 清潔感', 'ブラック / 重厚感', 'レッド / 情熱', 'ブルー / 冷静', 'ピンク / キュート', 'グリーン / 癒やし', 'バイオレット / 神秘的']
        },
        {
            id: 'existing',
            question: '現在使用しているアバター名や、お気に入りのポイント・直したい点はありますか？（任意）',
            type: 'text'
        }
    ]
};

// DOM Elements
const screens = {
    home: document.getElementById('screen-home'),
    consult: document.getElementById('screen-consult'),
    checkpoint: document.getElementById('screen-checkpoint'),
    result: document.getElementById('screen-result')
};

const dialogueContainer = document.getElementById('dialogue-container');
const questionText = document.getElementById('question-text');
const optionsGrid = document.getElementById('options-grid');
const inputArea = document.getElementById('input-area');
const textInput = document.getElementById('text-input');
const nextBtn = document.getElementById('next-btn');
const progressFill = document.getElementById('progress-fill');
const conceptSheet = document.getElementById('concept-sheet');
const checkpointSummary = document.getElementById('checkpoint-summary');

// Init
document.getElementById('start-btn').addEventListener('click', startConsultation);
document.getElementById('restart-btn').addEventListener('click', () => location.reload());
document.getElementById('checkpoint-ok').addEventListener('click', () => {
    APP_STATE.isEditMode = false;
    APP_STATE.currentStep++;
    showStep();
});
document.getElementById('checkpoint-edit').addEventListener('click', () => {
    alert('項目をクリックして直接修正してください。');
});
document.getElementById('download-btn').addEventListener('click', () => {
    window.print();
});
nextBtn.addEventListener('click', () => handleAnswer(textInput.value));

function startConsultation() {
    switchScreen('consult');
    showStep();
}

function switchScreen(screenKey) {
    Object.values(screens).forEach(s => {
        s.classList.remove('active');
        s.scrollTo(0, 0); // Scroll container to top
    });
    screens[screenKey].classList.add('active');
}

function showStep() {
    const step = APP_STATE.steps[APP_STATE.currentStep];
    
    if (step.type === 'checkpoint') {
        showCheckpoint();
        return;
    }

    switchScreen('consult');
    questionText.innerText = step.question;
    optionsGrid.innerHTML = '';
    inputArea.classList.add('hidden');
    
    // Update progress
    const progress = (APP_STATE.currentStep / APP_STATE.steps.length) * 100;
    progressFill.style.width = `${progress}%`;

    let options = step.options;
    if (step.dependsOn) {
        const parentValue = APP_STATE.answers[step.dependsOn];
        options = step.options[parentValue] || Object.values(step.options)[0];
    }

    if (step.type === 'choice') {
        options.forEach(opt => {
            const card = document.createElement('div');
            card.className = 'option-card';
            card.innerText = opt;
            card.onclick = () => handleAnswer(opt);
            optionsGrid.appendChild(card);
        });
    } else if (step.type === 'text') {
        inputArea.classList.remove('hidden');
        textInput.value = '';
        textInput.focus();
    }
}

function showCheckpoint() {
    switchScreen('checkpoint');
    const data = APP_STATE.answers;
    const summaryFields = [
        { id: 'gender', label: '性別感', stepIdx: 0 },
        { id: 'attribute', label: 'メイン属性', stepIdx: 1 },
        { id: 'sub_attribute', label: '詳細スタイル', stepIdx: 2 },
        { id: 'silhouette', label: 'シルエット', stepIdx: 3 },
        { id: 'personality', label: '性格', stepIdx: 4 },
        { id: 'worldview', label: '世界観', stepIdx: 5 }
    ];

    checkpointSummary.innerHTML = summaryFields.map(f => `
        <div class="summary-item" onclick="jumpToStep(${f.stepIdx})">
            <strong>${f.label}:</strong> ${data[f.id] || '未回答'} 
            <span style="float:right; font-size:0.8rem; opacity:0.5">修正する</span>
        </div>
    `).join('');
}

function jumpToStep(idx) {
    APP_STATE.currentStep = idx;
    APP_STATE.isEditMode = true;
    showStep();
}

function handleAnswer(answer) {
    const step = APP_STATE.steps[APP_STATE.currentStep];
    APP_STATE.answers[step.id] = answer || '特になし';

    if (APP_STATE.isEditMode) {
        // Check if NEXT step depends on the one just answered
        const nextIdx = APP_STATE.currentStep + 1;
        if (nextIdx < APP_STATE.steps.length && APP_STATE.steps[nextIdx].dependsOn === step.id) {
            APP_STATE.currentStep = nextIdx;
            showStep();
        } else {
            APP_STATE.currentStep = APP_STATE.steps.findIndex(s => s.type === 'checkpoint');
            showStep();
        }
    } else {
        APP_STATE.currentStep++;
        if (APP_STATE.currentStep < APP_STATE.steps.length) {
            showStep();
        } else {
            generateResult();
        }
    }
}

function generateResult() {
    switchScreen('result');
    const data = APP_STATE.answers;
    const result = generateConceptContent(data);

    conceptSheet.innerHTML = `
        <div class="sheet-header">
            <h1 class="glow-text">Avatar Concept Sheet</h1>
            <p style="color:var(--accent-cyan)">Case ID: #${Math.floor(Math.random()*9000)+1000}</p>
        </div>
        
        <div class="sheet-section">
            <h3>Character Profile / キャラクター性</h3>
            <p><strong>名前案:</strong> ${result.name}</p>
            <p><strong>内面の傾向:</strong> ${result.personalityProse}</p>
            <p><strong>口調のイメージ:</strong> ${result.tone}</p>
        </div>

        <div class="sheet-section" style="background: rgba(255,255,255,0.02); padding: 1.5rem; border-radius: 16px;">
            <h3>Presence in VRChat / 使用目的</h3>
            <p><strong>活動の指針:</strong> ${result.purposeDesc}</p>
        </div>

        <div class="sheet-section" style="margin-top:2rem">
            <h3>Background Story / バックストーリー</h3>
            <p style="color:var(--text-secondary); line-height:1.8; font-size:1.05rem;">${result.story}</p>
        </div>

        <div class="sheet-section" style="border-top:1px solid var(--glass-border); padding-top:2rem">
            <h3>Visual Direction / ビジュアル案</h3>
            <div class="sheet-tags">
                <span class="tag">${data.attribute}</span>
                <span class="tag">${data.gender}</span>
                <span class="tag">${result.visualKey}</span>
            </div>
            <p style="margin-top:1rem"><strong>髪・瞳:</strong> ${result.hairEye}</p>
            <p><strong>服装:</strong> ${result.outfit}</p>
            <p><strong>カラーパレット:</strong></p>
            <div class="color-palette">
                ${result.colors.map(c => `<div class="color-swatch" style="background:${c}" title="${c}"></div>`).join('')}
            </div>
        </div>

        <div class="sheet-section" style="grid-column: 1 / -1; border-top: 1px solid var(--glass-border); padding-top: 2rem;">
            <h3>Unity / VRC Implementation / 改変のヒント</h3>
            <ul style="list-style: none; padding-left: 0;">
                <li style="margin-bottom:1rem">✨ <strong>${result.unityTip1}</strong></li>
                <li style="margin-bottom:1rem">🎨 <strong>${result.unityTip2}</strong></li>
                <li style="margin-bottom:1rem">💡 <strong>${result.unityTip3}</strong></li>
            </ul>
        </div>
    `;
}

function generateConceptContent(data) {
    const res = {
        name: '未設定',
        tone: '標準的',
        story: '',
        visualKey: `${data.sub_attribute} / ${data.silhouette}`,
        hairEye: '',
        outfit: '',
        colors: [],
        unityTip1: '',
        unityTip2: '',
        unityTip3: ''
    };

    // Personality Prose Generation (Less literal)
    const personaltyProseMap = {
        'クール / 冷静': '感情の起伏が極めて少なく、常に客観的な視点で物事を捉える癖がある。周囲からは冷淡に見られがちだが、その観察眼は極めて鋭い。',
        '元気 / 明るい': '周囲をパッと明るくするようなポジティブなエネルギーに満ち溢れている。困難な状況でも希望を見出すことができ、自然と人が集まってくる。',
        'ツンデレ': '本心とは裏腹な強気な言動をとってしまうが、ふとした瞬間に隠しきれない優しさや照れが垣間見える。言葉以上に行動で気持ちを示すタイプ。',
        '天然 / おっとり': '独自のペースを崩さず、どこか浮世離れした穏やかな空気感を纏っている。意図せず周囲を和ませる、天性の癒やし効果を持っている。',
        '知的 / ミステリアス': '論理的な思考を好み、知識の探求に余念がない。その柔らかな微笑みの奥に何を考えているのか、誰にも読み取らせないミステリアスな影がある。',
        '狂気 / 闇落ち': 'ある出来事を境に倫理や常識のタガが外れ、独自の狂信的な正義や欲望に従って動くようになった。その瞳には危うい輝きが宿っている。',
        '優しい / 癒やし': '他者の痛みに敏感で、常に寄り添うような深い慈愛を持っている。彼女（あるいは彼）の存在そのものが、荒廃した世界での唯一の救い。',
        'ヤンデレ': '独占欲が非常に強く、一度心を許した相手に対しては、常軌を逸した深い愛情と執着を向ける。その熱量は時に美しく、時に恐ろしい。'
    };
    res.personalityProse = personaltyProseMap[data.personality] || 'その内面は複雑に絡み合い、一言では言い表せない深みを持っている。';

    // Color logic
    const colorMap = {
        'ホワイト / 清潔感': ['#ffffff', '#e0f7fa', '#bdbdbd'],
        'ブラック / 重厚感': ['#1a1a1b', '#37474f', '#000000'],
        'レッド / 情熱': ['#d32f2f', '#ff5252', '#000000'],
        'ブルー / 冷静': ['#1976d2', '#448aff', '#cfd8dc'],
        'ピンク / キュート': ['#c2185b', '#f8bbd0', '#f48fb1'],
        'グリーン / 癒やし': ['#388e3c', '#c8e6c9', '#a5d6a7'],
        'バイオレット / 神秘的': ['#7b1fa2', '#e1bee7', '#ce93d8']
    };
    res.colors = colorMap[data.color] || ['#ffffff', '#888888', '#000000'];

    const attributeContext = {
        '聖歌隊 / 讃美': '清らかな旋律が響く聖域の守護者',
        '堕天使 / 闇堕ち': '光の世界を追われ、影に身を投じた孤独な翼',
        '守護騎士': '決して折れぬ誓いを盾に、混沌の淵に立つ者',
        'サイバーパンク / 犯罪者': '電脳の海で自由を貪る、名もなき反逆者',
        'アンドロイド / 実験体': '電気信号とプログラムの狭間で、初めての「心」を探し求める依代',
        'アイドル / ステージ': '多くの視覚（データ）を釘付けにする、至高の偶像'
    };

    const world = data.worldview.includes('サイバー') ? '電脳のネオンが滲む静かな雨の街' : 
                  data.worldview.includes('ファンタジー') ? '精霊の息吹が木霊する古の森' : 
                  data.worldview.includes('日常') ? '午後の陽光が優しく降り注ぐ、ありふれた街角' : '人知を超えた宿命が渦巻く世界';

    res.story = `${world}において、${attributeContext[data.sub_attribute] || '自らのルーツを探し求める過酷な旅路の途中にいる者'}としてその名を密かに知られている。${res.personalityProse}${data.existing !== '特になし' ? 'かつての姿（' + data.existing + '）を残照に感じながら、' : ''}現在は新たな可能性を求めてこの境界（VRChat）へと辿り着いた。`;

    // Purpose Section (Decoupled)
    const purposeContext = {
        'ひたすらかわいい': '見る者の心を一瞬で奪う無垢な愛らしさを追求し、癒やしの象徴となること。',
        'かっこいい / 荘厳': '圧倒的な威風と品格を見せつけ、その場にいるすべての者を感服させること。',
        'ホラー / 怖い系': '日常の裏側に潜む根源的な恐怖を、芸術的な美しさとともに表現すること。',
        'VTuber配信・動画用': '画面越しでも決して薄れない、唯一無二の鮮烈な個性を確立すること。',
        'ロールプレイ専用': 'その世界の秩序（あるいは混沌）の一部となり、欠かせない一編の叙事詩を紡ぐこと。',
        '交流・遊ぶ用': '多種多様な魂が交差するこの場所で、心躍るような新しい繋がりを創り出すこと。'
    };
    res.purposeDesc = purposeContext[data.purpose] || '自分自身の未知なる側面を、他者との触れ合いを通じて発見すること。';

    // Name & Tone (Refined)
    const namePrefixes = {
        '天使系': ['ルミナス', 'セレスティ', 'アリエル', 'ガブリエ'],
        '悪魔系': ['ベルゼ', 'リリス', 'モルガナ', 'ディアブロ'],
        '和風 / 侍 / 巫女': ['緋桜', '蒼月', '不知火', '千代'],
        'SF / サイバー': ['ネオン', 'ゼノン', 'アイリス', 'プロト'],
        'ファンタジー / 魔法': ['エリュシオン', 'ミラージュ', 'ルーン', 'ステラ'],
        '日常系 / カジュアル': ['ユウ', 'ハル', 'ナナ', 'レン'],
        'VTuber風': ['キラリ', 'メル', 'チョコ', 'ポップ'],
        'メカニカル / ロボ': ['TYPE-', 'UNIT-', 'CORE-', 'MECH-']
    };
    
    const prefix = namePrefixes[data.attribute] ? namePrefixes[data.attribute][Math.floor(Math.random() * 4)] : 'シオン';
    const suffix = data.gender.includes('女性') ? '・エル' : data.gender.includes('男性') ? '・ガイア' : '・ゼロ';
    res.name = `${prefix}${suffix}`;

    if (data.attribute.includes('和風')) {
        const waNames = ['白狐（ビャッコ）', '朧（オボロ）', '暁（アカツキ）', '宵（ヨイ）'];
        res.name = waNames[Math.floor(Math.random() * waNames.length)];
        res.tone = '時代劇を思わせる古風な外向きの顔と、親しい相手にだけ見せる現代的な素顔の使い分け。';
    } else {
        res.tone = `${data.personality.split(' / ')[0]}な資質を感じさせる、${data.gender}らしい洗練された言い回し。`;
    }

    // Visuals
    res.hairEye = `メインカラーの「${data.color ? data.color.split(' / ')[0] : '指定色'}」を大胆に配しつつ、瞳には補色や${data.attribute.includes('SF') ? '発光回路' : '星の瞬き'}を取り入れることで、${data.silhouette}なシルエットの対比を際立たせます。`;
    res.outfit = `${data.sub_attribute}の機能美を${data.silhouette && data.silhouette.includes('ボリューム') ? 'ダイナミックな重ね着' : 'シャープな裁断'}で再解釈。特にアクセントカラーによる「境界線」の演出が重要です。`;

    // Unity Tips
    res.unityTip1 = `${data.silhouette && data.silhouette.includes('タイト') ? 'ボディラインの美しさを損なわないよう、PhysBoneの衝突判定（Collider）を精密に調整し、めり込みを回避しましょう。' : '衣装の揺れをPhysBoneで優雅に制御し、移動時のシルエット変化に余韻を持たせることで存在感を強化しましょう。'}`;
    res.unityTip2 = `シェーダー設定にて、${res.purposeDesc.includes('かっこいい') ? 'リムライトを強調して輪郭を際立たせ、' : 'サブサーフェス・スキャッタリングで肌の質感を柔らかくし、'} "${data.color ? data.color.split(' / ')[0] : '指定色'}" の深みを引き出してください。`;
    res.unityTip3 = `【アドバイス】"${res.purposeDesc}"という目的を達成するため、表情の変化（Expression Menu）にキャラクターの二面性やバックストーリーを感じさせる仕掛けを盛り込みましょう。`;

    return res;
}
