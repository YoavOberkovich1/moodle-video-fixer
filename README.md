# Lecture Flip · BGU

הגדילו את חלון המרצה או הלוח בהקלטות Moodle של אוניברסיטת בן־גוריון. המצגת תמשיך להתעדכן בחלון קטן בפינה. לחיצה על החלונית תחזיר את הפריסה המקורית.

תוסף קהילתי עצמאי ל־Google Chrome במחשב. מיועד להקלטות שבהן המצלמה והמצגת כבר משולבות בסרטון אחד. התוסף אינו מטעם האוניברסיטה.

## התקנה

1. בדף המאגר ב־GitHub לחצו על **Code** ואז על **Download ZIP**.
2. חלצו את הקובץ לתיקייה קבועה. כרום זקוק לקבצים גם אחרי ההתקנה.
3. פתחו בכרום את `chrome://extensions` והפעילו **Developer mode**.
4. לחצו על **Load unpacked** ובחרו בתיקיית **extension** שבתוך הפרויקט. בתיקייה שבחרתם אמור להופיע `manifest.json`.
5. רעננו דפי הקלטות שכבר היו פתוחים. פתחו הקלטה מתוך **Course Media** והפעילו את הסרטון בנגן.

## איך מחליפים בין הלוח למצגת

1. הזיזו את העכבר אל החלק העליון של הנגן ולחצו על **הפעל**.
2. גררו מהסימון הירוק בפינה שבה נמצאת המצלמה אל הפינה הנגדית של חלון המצלמה. לדוגמה, אם המצלמה למעלה מימין, גררו שמאלה ולמטה עד לגבול הפנימי שלה.
3. בדקו את המסגרת. לתיקון, גררו שוב מהפינה. לאישור לחצו על **אישור והחלפה**. לביטול לחצו על **ביטול** או Esc.
4. לחצו על התצוגה המוקטנת או על **חזרה למצגת** כדי לחזור. **החלף תצוגה** ישתמש שוב באותו מלבן עד לרענון הדף.

| פעולה | שימוש |
| --- | --- |
| **סימון מחדש** | התאמה כשהפריסה בהקלטה משתנה |
| **הסתר מצגת** | הסרת החלונית אם היא מסתירה חלק מהלוח |
| **חדד תמונה** | הפעלת חידוד מקומי ניסיוני. לחצו שוב להשוואה למקור |
| Alt+Shift+L או Option+Shift+L במק | התחלת סימון או החלפה מהירה כשהדף ממוקד |

אם בועת התגובות מכסה פינה, התחילו מהנקודה הירוקה מעט פנימה. הבחירה תיצמד לפינה עצמה. אם הסרגל אינו נראה, הזיזו את העכבר, סגרו את חלונית התגובות או עברו למסך מלא בנגן.

## מה קורה בתמונה

המסגרת מסומנת ביחס לתמונה עצמה, בלי השוליים השחורים. התוסף חותך ומגדיל את הווידאו הקיים בעזרת CSS ושומר על יחס הגובה לרוחב. בחלונית הקטנה הוא מצייר את הפריים המקורי ב־Canvas ומכסה בשחור את מיקום המצלמה. החלק הזה של השקופית כבר הוסתר בהקלטה. כדי לראות אזור שהחלונית מכסה בתצוגה המוגדלת אפשר להסתיר אותה.

## חידוד ניסיוני

**חדד תמונה** מפעיל מודל קטן שרץ מקומית. לאחר ההפעלה, הכפתור מציין את המצב הפעיל.

- **כיבוי חידוד AI ×2** מציין שרשת קונבולוציה מעריכה ארבעה ערכי בהירות לכל פיקסל. למשל, אזור של 320×180 הופך ל־640×360. המודל אומן על קווים סינתטיים. פרטים חזויים עלולים להיות שגויים, במיוחד סימנים מתמטיים. השוו למקור בלחיצה נוספת.
- **כיבוי חידוד תצוגה** מציין מודל מקומי שלמד להעריך את התיקון לבהירות מתוך הסביבה של כל פיקסל. הוא רץ ישירות בשכבת התצוגה של הדפדפן בלי קריאת פיקסלים לקוד ובלי הכפלת הרזולוציה. מצב זה נבחר אם אין גישה לפיקסלים, אין תמיכה בדפדפן או הבחירה גדולה מ־150,000 פיקסלים במקור.

לאחר ההפעלה הזיזו את מחוון העוצמה בין 1 ל־5. מומלץ להתחיל ב־3 ולהוריד ל־2 אם רואים רעש או הילות. לחצו על **השוואה** כדי לראות את צד שמאל במקור ואת צד ימין אחרי חידוד. לחצו על **סיום השוואה** כדי להחזיר חידוד לכל התמונה.

שני המצבים משאירים את האזור החסר במצגת שחור. החידוד כבוי בהתחלה ובכל אישור של מלבן חדש.

## פרטיות ותאימות

- סקריפט התוכן מוגבל לדפים בכתובת `https://moodle.bgu.ac.il/moodle/blocks/video/viewvideo.php*`. התוסף מסתמך על מבנה הנגן Video.js של האתר ועלול לדרוש התאמה אם האתר ישתנה.
- אין שרת, מעקב, שירות ענן, בקשות רשת מטעם התוסף או שמירה של תוכן ההרצאה. המלבן נשמר בזיכרון הטאב בלבד. ההרשאות לצפייה נשארות באחריות Moodle.
- הנגן המקורי שולט בקול, בקצב הניגון ובכתוביות. מצב תמונה בתוך תמונה של מערכת ההפעלה עשוי להציג את המקור. אם אין תמונה זמינה עדיין, הפעילו את הווידאו בנגן.
- השתמשו בתוסף בהתאם להנחיות המוסד. בדיווח על תקלה אל תצרפו הקלטות, כתובות פרטיות או פרטי התחברות.

## עדכון והסרה

לעדכון, החליפו את תוכן תיקיית **extension** בקבצים החדשים ולחצו על כפתור הרענון של התוסף במסך התוספים. להסרה לחצו על **Remove**. בשני המקרים רעננו את עמוד ההקלטה.

## Development

Standalone Manifest V3 content scripts. No build step or third-party dependencies. Load the `extension` directory directly. Run the geometry tests with Node.js 20 or newer.

```sh
node --test tests/*.test.js
```

Smoke test with an authorized recording. Try a drag away from the corners, cancel a selection, confirm a corner selection, check the black mask, switch to full screen, toggle sharpening, seek, and return to the original layout. Verify the playhead and captions remain in sync.

### Model

Run `node training/train.js` to regenerate the bundled weights from seeded synthetic stroke and edge samples. The trainer pairs four high-resolution intensities with a blurred, noisy 3×3 neighborhood. Eight center-relative inputs feed eight ReLU channels followed by four residual outputs, with 104 learned scalars in total. A 2× pixel shuffle places these predictions around the original pixel. Inference limits the correction using local contrast and applies the same change to each color channel. For cross-origin playback, a separately trained display model estimates a same-resolution residual. It uses a symmetric 3×3 zero-sum convolution, a learned 257-point response curve, and a residual addition per RGB channel. Chrome runs the model as an SVG filter without exposing frames to JavaScript. Both paths finish with a scale-aware, soft-thresholded unsharp mask and adjustable contrast. The trainer fits the response curve on 50,000 synthetic neighborhoods and selects the kernel on 10,000 validation samples. No lecture data or model downloads are required.
