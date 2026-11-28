(function (root) {
  'use strict';
  const ALLERGENS = [
    ['milk', 'Milk', 'Lait', 'الحليب'], ['eggs', 'Eggs', 'Œufs', 'البيض'],
    ['peanuts', 'Peanuts', 'Arachides', 'الفول السوداني'], ['tree_nuts', 'Tree nuts', 'Fruits à coque', 'المكسرات'],
    ['gluten', 'Gluten-containing cereals', 'Céréales contenant du gluten', 'الحبوب المحتوية على الغلوتين'],
    ['soy', 'Soy', 'Soja', 'الصويا'], ['fish', 'Fish', 'Poisson', 'السمك'],
    ['crustaceans', 'Crustaceans (e.g. shrimp)', 'Crustacés (ex. crevettes)', 'القشريات مثل الروبيان'],
    ['sesame', 'Sesame', 'Sésame', 'السمسم'], ['mustard', 'Mustard', 'Moutarde', 'الخردل'],
    ['celery', 'Celery', 'Céleri', 'الكرفس'], ['sulphites', 'Sulphites', 'Sulfites', 'الكبريتيت'],
    ['lupin', 'Lupin', 'Lupin', 'الترمس'], ['molluscs', 'Molluscs', 'Mollusques', 'الرخويات']
  ].map(([id,en,fr,ar]) => ({id,en,fr,ar}));
  const tr = (en, fr, ar) => ({en,fr,ar});
  const MEALS = [
    {id:'M01',kind:'couscous',name:tr('Roasted vegetable couscous','Couscous aux légumes rôtis','كسكس بالخضروات المشوية'),
      subtitle:tr('Colourful vegetables, chickpeas & herbs','Légumes, pois chiches et herbes','خضروات وحمص وأعشاب'),
      ingredients:[tr('Wheat couscous','Semoule de blé','سميد القمح'),tr('Chickpeas','Pois chiches','حمص'),tr('Carrot','Carotte','جزر'),tr('Courgette','Courgette','كوسة'),tr('Olive oil','Huile d’olive','زيت الزيتون'),tr('Parsley','Persil','بقدونس')],
      allergens:['gluten'],mayContain:[],crossContact:'unknown',vegetarian:true,vegan:true,halal:'unknown',serving:350,kcal:480,protein:14,carbs:73,fat:14},
    {id:'M02',kind:'pasta',name:tr('Creamy chicken pasta','Pâtes au poulet et à la crème','معكرونة بالدجاج والكريمة'),
      subtitle:tr('Pasta with chicken, cream & garlic','Pâtes, poulet, crème et ail','معكرونة ودجاج وكريمة وثوم'),
      ingredients:[tr('Wheat pasta','Pâtes de blé','معكرونة القمح'),tr('Chicken','Poulet','دجاج'),tr('Milk cream','Crème de lait','كريمة الحليب'),tr('Garlic','Ail','ثوم'),tr('Olive oil','Huile d’olive','زيت الزيتون')],
      allergens:['gluten','milk'],mayContain:['eggs'],crossContact:'declared',vegetarian:false,vegan:false,halal:'unknown',serving:380,kcal:650,protein:34,carbs:68,fat:27},
    {id:'M03',kind:'soup',name:tr('Lentil & chickpea harira','Harira aux lentilles et pois chiches','حريرة بالعدس والحمص'),
      subtitle:tr('A warm bowl of lentils, tomato & herbs','Lentilles, tomate et herbes','عدس وطماطم وأعشاب'),
      ingredients:[tr('Lentils','Lentilles','عدس'),tr('Chickpeas','Pois chiches','حمص'),tr('Tomato','Tomate','طماطم'),tr('Celery','Céleri','كرفس'),tr('Wheat flour','Farine de blé','دقيق القمح'),tr('Onion','Oignon','بصل')],
      allergens:['gluten','celery'],mayContain:[],crossContact:'unknown',vegetarian:true,vegan:true,halal:'unknown',serving:300,kcal:310,protein:14,carbs:48,fat:7},
    {id:'M04',kind:'yogurt',name:tr('Yogurt, fruit & almonds','Yaourt, fruits et amandes','زبادي وفواكه ولوز'),
      subtitle:tr('Yogurt with berries, banana & almonds','Yaourt, fruits rouges, banane et amandes','زبادي وتوت وموز ولوز'),
      ingredients:[tr('Milk yogurt','Yaourt au lait','زبادي الحليب'),tr('Almonds','Amandes','لوز'),tr('Banana','Banane','موز'),tr('Berries','Fruits rouges','توت')],
      allergens:['milk','tree_nuts'],mayContain:['peanuts'],crossContact:'declared',vegetarian:true,vegan:false,halal:'unknown',serving:180,kcal:260,protein:12,carbs:30,fat:10},
    {id:'M05',kind:'special',name:tr('Today’s seasonal special','Le plat du jour','طبق اليوم'),
      subtitle:tr('Ingredient record awaiting completion','Fiche ingrédients à compléter','قائمة المكونات غير مكتملة'),
      ingredients:null,allergens:null,mayContain:null,crossContact:'unknown',vegetarian:null,vegan:null,halal:'unknown',serving:null,kcal:null,protein:null,carbs:null,fat:null}
  ];
  function normalise(value) {
    return String(value ?? '').normalize('NFKD').replace(/\p{M}/gu,'').replace(/[’‘]/g,"'").toLocaleLowerCase().trim().replace(/\s+/g,' ');
  }
  function containsPhrase(text, phrase) {
    const n=normalise(phrase); if(!n) return false;
    const escaped=n.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
    return new RegExp('(^|[^\\p{L}\\p{N}])'+escaped+'($|[^\\p{L}\\p{N}])','u').test(normalise(text));
  }
  function assessMeal(meal, profile={}) {
    const selected=new Set(Array.isArray(profile.allergens)?profile.allergens:[]);
    const declared=(meal.allergens || []).filter(id=>selected.has(id));
    const possible=(meal.mayContain || []).filter(id=>selected.has(id));
    const custom=(profile.custom || []).filter(term=>(meal.ingredients || []).some(i=>Object.values(i).some(v=>containsPhrase(v,term))));
    const preferences=[];
    if(profile.vegetarian && meal.vegetarian===false) preferences.push('vegetarian');
    if(profile.vegan && meal.vegan===false) preferences.push('vegan');
    if(profile.halal && meal.halal!=='declared') preferences.push('halal_unknown');
    const unknown=!Array.isArray(meal.ingredients)||!Array.isArray(meal.allergens);
    return {declared,possible,custom,preferences,unknown,crossContactUnknown:meal.crossContact==='unknown',
      hasFlags:declared.length+possible.length+custom.length+preferences.length>0,
      status:unknown?'unknown':(declared.length||custom.length)?'match':possible.length?'possible':preferences.length?'preference':'no_match'};
  }
  function parseMealCode(input, base='https://smartfood.example') {
    const raw=String(input??'').trim();
    const direct=MEALS.find(m=>m.id===raw.toUpperCase()); if(direct) return direct.id;
    try { const url=new URL(raw,base); const code=url.searchParams.get('meal')?.toUpperCase(); return MEALS.some(m=>m.id===code)?code:null; } catch { return null; }
  }
  const api={ALLERGENS,MEALS,normalise,containsPhrase,assessMeal,parseMealCode};
  root.SmartFoodLogic=api;
  if(typeof module!=='undefined' && module.exports) module.exports=api;
})(typeof globalThis!=='undefined'?globalThis:window);
