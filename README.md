# Lecture Flip · BGU

הגדילו את חלון המרצה או הלוח בהקלטות Moodle של אוניברסיטת בן־גוריון. המצגת תמשיך להתעדכן בחלון קטן בפינה. לחיצה על החלונית מחליפה בין התצוגות. אפשר גם להגדיל אותה בגרירה.

תוסף קהילתי עצמאי ל־Google Chrome במחשב. מיועד להקלטות שבהן המצלמה והמצגת כבר משולבות בסרטון אחד. התוסף אינו מטעם האוניברסיטה.

## התקנה

1. בדף המאגר ב־GitHub לחצו על **Code** ואז על **Download ZIP**.
2. חלצו את הקובץ לתיקייה קבועה. כרום זקוק לקבצים גם אחרי ההתקנה.
3. פתחו בכרום את `chrome://extensions` והפעילו **Developer mode**.
4. לחצו על **Load unpacked** ובחרו בתיקיית **extension** שבתוך הפרויקט. בתיקייה שבחרתם אמור להופיע `manifest.json`.
5. רעננו דפי הקלטות שכבר היו פתוחים. פתחו הקלטה מתוך **Course Media** והפעילו את הסרטון בנגן.

## איך משתמשים

- **גרירה** — משכו את החץ האלכסוני בפינה השמאלית התחתונה של חלון המצלמה. היחס בין הרוחב לגובה נשמר. לחצו פעמיים על החץ לאיפוס. אפשר גם למקד את הידית במקלדת, לשנות את הגודל בחצים ולאפס עם Home.
- **לחיצה על החלונית** — מחליפה בין המצלמה למצגת. לכל אחת גודל נפרד שנשמר עד סימון מחדש או רענון.
- **סימון מחדש** — כשהחיתוך שגוי, לחצו על סמל החיתוך וגררו מאחת מארבע הפינות פנימה עד לגבול המצלמה. לחצו על אישור או Esc לביטול. אפשר להתחיל מעט פנימה אם בועת התגובות מסתירה את הפינה. הידית תעבור לפינה שפונה למרכז התמונה.
- **החלף מסכים** — בלחיצה ראשונה לפני שימוש בחלונית, הכפתור מאפשר לסמן את האזור ידנית. לאחר מכן הוא מחליף בין התצוגות. קיצור המקלדת הוא Alt+Shift+L.
- **מזעור** — לחצו על מינוס בסרגל או על החלונית. לחצו על פלוס להחזרה. הקיצור Alt+Shift+K ממזער ופותח את הסרגל. במק השתמשו ב־Option במקום Alt.

ברירת המחדל מניחה שהמצלמה תופסת שישית מהרוחב ומהגובה בפינה הימנית העליונה. כאשר התמונה המקורית מוסתרת בהקלטה עצמה, השטח החסר נצבע בשחור. סימון המצלמה קובע את החיתוך. גרירת הידית משנה רק את גודל ההצגה.

## שיפור איכות

לחצו על **שפר איכות** להפעלה ולפתיחת ההגדרות. המתג בפאנל מכבה את העיבוד. לחיצה מחוץ לפאנל סוגרת אותו ושומרת על ההגדרות. כשהמצלמה במרכז, **השוואה למקור** מציגה משמאל את ההגדלה הרגילה ומימין את השיפור.

| רמה | מתי להשתמש |
| --- | --- |
| 1 · מרצה | ברירת המחדל, שיפור עדין לפנים ולתנועה |
| 2 · מרצה ולוח | לכתב יד קטן לצד המרצה |
| 3 · כתב דהוי | לקווים חלשים שעלולים להיעלם בהגדלה. ברמה זו עלולים להופיע רעש והילות |

הרזולוציה נפרדת מעוצמת החידוד. בחיתוך של 320×180, ברירת המחדל ×4 מפיקה 1280×720. אם הניגון מקרטע עברו ל־×2 שמפיק 640×360. בעיבוד חיתוך גדול מ־150,000 פיקסלים או כשתוצאת הכיול של השלב הנוסף אינה תקינה, התוסף משתמש ב־×2. הפאנל מראה את גודל החיתוך, רזולוציית הפלט וקצב קריאות העיבוד בזמן הניגון.

גם בפלט 720p, מידע שנמחק בהקלטה עלול להישאר בלתי קריא. פיקסלים חזויים הם הערכה. בדקו סימנים מתמטיים מול המקור כשיש ספק.

### הפעלת רשת LiveActionSR על הקלטה ב־Moodle

1. הפעילו את הסרטון. ודאו שהחלונית מסומנת נכון ובחרו **שפר איכות**.
2. לחצו על **הפעל מודל מלא**. Chrome יציג בקשת שיתוף בשם אתר Moodle. אשרו רק את הכרטיסייה הנוכחית של ההקלטה.
3. חכו לשם המודל בפאנל. **LiveActionSR** מציין שהרשת המלאה עובדת ברמה 1. **LiveActionSR Quality + Board** משלב אותה עם חידוד ללוח ברמות 2 ו־3. **Board** לבדו מציין עיבוד מקומי קל ללא הרשת המלאה.
4. לסיום לחצו **עצור שיתוף** בפאנל או דרך כפתור השיתוף של Chrome. השיתוף יופסק גם בכיבוי השיפור, בסימון מחדש או ביציאה מהעמוד. מזעור הסרגל משאיר את השיפור פעיל.

**Quality** היא ברירת המחדל של המודל המלא. אם הניגון מקרטע, בחרו **Balanced**. בדקו את שם המודל ואת קצב העיבוד בפאנל.

**לוח מקורי** מציג על גבי המצלמה המוגדלת את אזור המצגת מאותו פריים. הפעילו אותו כשהמצגת מציגה את אותו כתב שמוקרן מאחורי המרצה. המיקום משוער ומותאם לפריסת תרגול 8. אם הכתב כפול או שהשכבה מסתירה את המרצה, לחצו שוב לכיבוי.

המצב המלא דורש Chrome למחשב עם [Element Capture](https://developer.chrome.com/docs/web-platform/element-capture), תמיכת WebGL2 וחיתוך של עד 150,000 פיקסלים. השאירו את הנגן גלוי. אם השיתוף אינו זמין או נדחה, אפשר להמשיך עם Board. האישור זמני ויש לחדש אותו בכל הפעלה של השיתוף.

Chrome מבקש גישה לכרטיסייה. התוסף מגביל את הזרם למשטח שמכיל רק את החיתוך שסימנתם, לפני שהוא מחבר את הזרם לעיבוד. בחירת חלון, מסך או כרטיסייה אחרת אינה נתמכת. אין בקשה לשמע, למצלמת המחשב או למיקרופון. התוסף אינו מקליט, שומר או מעלה פריימים. השתמשו בשיתוף רק כאשר יש לכם רשות לכך.

## פרטיות ותאימות

- סקריפט התוכן מוגבל לדפים בכתובת `https://moodle.bgu.ac.il/moodle/blocks/video/viewvideo.php*`. התוסף מסתמך על מבנה הנגן Video.js של האתר ועלול לדרוש התאמה אם האתר ישתנה.
- אין שרת, מעקב, שירות ענן, בקשות רשת מטעם התוסף או שמירה של תוכן ההרצאה. המלבן נשמר בזיכרון הטאב בלבד. ההרשאות לצפייה נשארות באחריות Moodle.
- הנגן המקורי שולט בקול, בקצב הניגון ובכתוביות. מצב תמונה בתוך תמונה של מערכת ההפעלה עשוי להציג את המקור. אם אין תמונה זמינה עדיין, הפעילו את הווידאו בנגן.
- השתמשו בתוסף בהתאם להנחיות המוסד. בדיווח על תקלה אל תצרפו הקלטות, כתובות פרטיות או פרטי התחברות.

## עדכון והסרה

לעדכון, החליפו את תוכן תיקיית **extension** בקבצים החדשים ולחצו על כפתור הרענון של התוסף במסך התוספים. להסרה לחצו על **Remove**. בשני המקרים רעננו את עמוד ההקלטה.

## Implementation

Load the extension directory directly. Chrome schedules rendering with requestVideoFrameCallback. The original Video.js element retains audio, timing and controls.

- **Board** runs in the browser's display pipeline, including on cross-origin recordings. Four mirrored 5×5 predictors reconstruct the four subpixels around each sample. The implementation uses one 10×10 convolution over a zero-inserted grid. The coefficients sum to one per phase. The next pass estimates a luminance correction learned from blurred strokes and limits it near dark shapes. A motion gate reduces noise in stable regions and drops history after a seek. It does not perform motion compensation. No global brightness or contrast adjustment is applied.
- **4×** adds a second reconstruction pass with three learned taps per axis and mirrored subpixel positions. The counter measures processing callbacks during playback, including restricted frames accepted for inference in full model mode. It is not a GPU benchmark.
- **LiveActionSR** defaults to Quality (32 channels, 47,716 parameters) with Balanced (16 channels, 12,340 parameters) available for slower GPUs on eligible WebGL2 inputs up to 150,000 source pixels. At levels 2 and 3 the result is blended with Board. The network outputs 2×. At 4×, a separate learned pass doubles that result. For cross-origin sources, camera.js requests opt-in self-capture, waits for restrictTo() to resolve on the dedicated crop canvas and feeds those frames to WebGL2. The interface indicates the active path. See [third-party notices](THIRD_PARTY.md).
- Run `node training/distill.js` followed by `node training/ink.js` and `node training/refine.js` from the repository root to reproduce the Board weights. The first stage combines LiveActionSR predictions with clean synthetic targets. The second learns a residual lookup table using synthetic marker strokes. Reported PSNR values measure individual stages on generated validation data. They do not measure actual lecture accuracy. The older training/train.js and model.js files are historical experiments and are not loaded by the extension.
