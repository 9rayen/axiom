import { save } from './state';
const strings:Record<string,[string,string]>={
  'Physics is a draft. Rewrite it.':['Réécris les lois de la physique.','أعد كتابة قوانين الفيزياء.'],
  Play:['Jouer','العب'],Continue:['Continuer','تابع'],'Daily Axiom':['Défi du jour','تحدّي اليوم'],
  Workshop:['Atelier','الورشة'],Arcade:['Arcade','ساحة اللعب'],Codex:['Codex','سجل القوانين'],
  Settings:['Options','الإعدادات'],Worlds:['Mondes','العوالم'],'New law':['Nouvelle loi','قانون جديد'],
  Replay:['Revoir','إعادة العرض'],Done:['Fermer','تم'],
  Hint:['Indice','تلميح'],'Write my own':['Écrire','اكتب قانونك'],'Use the picker':['Choisir','اختر قانونًا'],
  Enact:['Appliquer','طبّق'],Preview:['Aperçu','معاينة'],Resume:['Reprendre','تابع'],
  'Show a hint':['Indice','تلميح'],'Restart, keep laws':['Rejouer avec les lois','أعد مع القوانين'],
  'Repeal all and restart':['Tout annuler','ألغِ القوانين وأعد اللعب'],'Leave level':['Quitter','مغادرة'],
  Next:['Suite','التالي'],Share:['Partager','مشاركة'],'Another way':['Autre solution','حل آخر'],
  Levels:['Niveaux','المراحل'],Home:['Accueil','الرئيسية'],Edit:['Modifier','تعديل'],
  'Sound effects':['Sons','المؤثرات الصوتية'],Music:['Musique','الموسيقى'],Haptics:['Vibrations','الاهتزاز'],
  'Reduce motion':['Réduire les animations','تخفيف الحركة'],'Large touch controls':['Grands boutons','أزرار كبيرة'],
  'Left-handed controls':['Mode gaucher','استخدام اليد اليسرى'],'Raise controls':['Relever les boutons','رفع الأزرار'],
  'Erase all progress':['Effacer la progression','مسح التقدم'],Erase:['Effacer','مسح'],Restore:['Restaurer','استعادة'],
  Purchases:['Achats','المشتريات'],Me:['Moi','أنا'],World:['Monde','العالم'],Stone:['Pierre','حجر'],
  'Point at it':['Pointer','حدّد باللمس'],'Jump higher':['Sauter plus haut','اقفز أعلى'],
  'Jump twice as high':['Hauteur double','ضاعف ارتفاع القفزة'],'Double jump':['Double saut','قفزة مزدوجة'],
  'Run faster':['Accélérer','اركض أسرع'],'Flip gravity when I jump':['Inverser en sautant','اعكس الجاذبية عند القفز'],
  'Weak gravity':['Faible gravité','جاذبية ضعيفة'],'Heavy gravity':['Forte gravité','جاذبية قوية'],
  'Upside down':['À l’envers','رأسًا على عقب'],'Normal gravity':['Gravité normale','جاذبية عادية'],
  'Slow time':['Ralentir','أبطئ الزمن'],'Stop time':['Figer le temps','أوقف الزمن'],'Fast time':['Accélérer le temps','سرّع الزمن'],
  'Mirror the controls':['Inverser','اعكس التحكم'],'Walk on it':['Marcher dessus','امشِ عليه'],
  'Walk through it':['Traverser','اعبر من خلاله'],'Make it safe':['Sécuriser','اجعله آمنًا'],
  'Make it deadly':['Rendre mortel','اجعله قاتلًا'],'Make it bouncy':['Faire rebondir','اجعله مرنًا'],
  'Make it disappear':['Effacer','أخفه'],'Freeze it':['Geler','جمّده'],'Turn it to stone':['Pétrifier','حوّله إلى حجر'],
  'Turn it to water':['Liquéfier','حوّله إلى ماء'],'Paint it':['Peindre','لوّنه'],
  Lava:['Lave','حمم'],Fire:['Feu','نار'],Water:['Eau','ماء'],Ice:['Glace','جليد'],Wood:['Bois','خشب'],
  Crystal:['Cristal','بلّور'],Crate:['Caisse','صندوق'],Player:['Joueur','اللاعب'],Ring:['Anneau','الحلقة'],
  Spikes:['Pointes','أشواك'],Plate:['Plaque','لوح'],Gate:['Porte','بوابة'],
  Test:['Tester','تجربة'],Undo:['Annuler','تراجع'],New:['Nouveau','جديد'],Save:['Sauver','حفظ'],
  Publish:['Publier','نشر'],'Import code':['Importer','استيراد'],'Daily challenge':['Défi du jour','تحدّي اليوم'],
  'Build a level':['Créer un niveau','صمّم مرحلة'],WHAT:['SUJET','الموضوع'],'DOES WHAT':['EFFET','التأثير']
};
export function tr(s:string){const lang=save.settings.language;
  return lang==='en'?s:strings[s]?.[lang==='ar'?1:0]??s;
}
export function language(){
  document.documentElement.lang=save.settings.language;
  document.querySelectorAll<HTMLElement>('#s-title .tag, #s-title button:not(#tPlay), #s-settings h2, #s-worlds h2, #s-codex h2, #btnLaw, #pause button, #rNext, #replay, #endReplay, #rShare, #rAgain, #bHint, #lDoes, #billT+.lab').forEach(node=>{
    node.dataset.original??=node.textContent||'';node.textContent=tr(node.dataset.original);
  });
}
