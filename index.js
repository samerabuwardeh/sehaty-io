// تقدير الاحتياج اليومي بمعادلة Mifflin–St Jeor.
const form = document.querySelector('#calorie-form');

if (form) {
  const result = document.querySelector('#result');
  const errorMessage = document.querySelector('#form-error');

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    errorMessage.textContent = '';

    const age = Number(form.elements.age.value);
    const height = Number(form.elements.height.value);
    const weight = Number(form.elements.weight.value);
    const activity = Number(form.elements.activity.value);

    if (age < 15 || age > 100 || height < 100 || height > 250 || weight < 30 || weight > 300) {
      errorMessage.textContent = 'يرجى إدخال قيم صحيحة ضمن النطاق الموضح لكل حقل.';
      return;
    }

    const genderAdjustment = form.elements.gender.value === 'male' ? 5 : -161;
    const restingEnergy = (10 * weight) + (6.25 * height) - (5 * age) + genderAdjustment;
    const dailyCalories = Math.round(restingEnergy * activity);
    const protein = Math.round(weight * 1.6);
    const fat = Math.round((dailyCalories * 0.25) / 9);
    const carbs = Math.round((dailyCalories - protein * 4 - fat * 9) / 4);

    result.replaceChildren();
    const heading = document.createElement('h3');
    heading.textContent = 'احتياجك اليومي التقديري';
    const number = document.createElement('strong');
    number.textContent = dailyCalories.toLocaleString('ar-SA');
    const unit = document.createElement('p');
    unit.textContent = 'سعرة حرارية تقريباً في اليوم';
    const notice = document.createElement('p');
    notice.textContent = 'هذه قيمة تقديرية للمحافظة على الوزن، وقد يختلف الاحتياج الفعلي من شخص لآخر.';
    const macros = document.createElement('p');
    macros.textContent = `احتياج الماكروز التقريبي: بروتين ${protein}غ، كربوهيدرات ${carbs}غ، دهون ${fat}غ.`;
    result.append(heading, number, unit, macros, notice);
    localStorage.setItem('sehatyTargets', JSON.stringify({ calories: dailyCalories, protein, carbs, fat }));
  });
}

// تتبع بسيط محلي في المتصفح؛ لا تُرسل البيانات إلى خادم.
const dashboard = document.querySelector('[data-dashboard]');
if (dashboard) {
  const targets = JSON.parse(localStorage.getItem('sehatyTargets') || '{"calories":2000,"protein":100,"carbs":250,"fat":65}');
  const foods = [
    { name: 'بيض (حبة)', calories: 72, protein: 6, carbs: 0, fat: 5 },
    { name: 'خبز عربي (رغيف صغير)', calories: 165, protein: 6, carbs: 33, fat: 1 },
    { name: 'أرز مطبوخ (كوب)', calories: 205, protein: 4, carbs: 45, fat: 0 },
    { name: 'صدر دجاج مطبوخ (100غ)', calories: 165, protein: 31, carbs: 0, fat: 4 },
    { name: 'موز (حبة)', calories: 105, protein: 1, carbs: 27, fat: 0 },
    { name: 'زبادي (علبة)', calories: 120, protein: 6, carbs: 12, fat: 5 },
    { name: 'شوفان (50غ)', calories: 190, protein: 7, carbs: 34, fat: 4 },
    { name: 'تفاح (حبة)', calories: 95, protein: 0, carbs: 25, fat: 0 }
  ];
  const storageKey = 'sehatyLog-' + new Date().toISOString().slice(0, 10);
  let log = JSON.parse(localStorage.getItem(storageKey) || '{"items":[],"water":0}');
  const foodForm = document.querySelector('#food-form');
  const list = document.querySelector('#food-list');
  const search = document.querySelector('#food-search');
  const quantityInput = document.querySelector('#food-quantity');
  const suggestions = document.querySelector('#food-options');
  const foodError = document.querySelector('#food-error');
  document.querySelector('#target-calories').textContent = targets.calories;
  document.querySelector('#target-protein').textContent = targets.protein;
  document.querySelector('#target-carbs').textContent = targets.carbs;
  document.querySelector('#target-fat').textContent = targets.fat;
  foods.forEach((food) => { const option = document.createElement('option'); option.value = food.name; suggestions.append(option); });
  function save() { localStorage.setItem(storageKey, JSON.stringify(log)); }
  function render() {
    list.replaceChildren();
    const totals = { calories: 0, protein: 0, carbs: 0, fat: 0 };
    log.items.forEach((item, index) => {
      Object.keys(totals).forEach((key) => { totals[key] += item[key] * item.quantity; });
      const row = document.createElement('li');
      row.className = 'food-row';
      const info = document.createElement('span'); info.textContent = `${item.name} × ${item.quantity} — ${Math.round(item.calories * item.quantity)} سعرة | ب ${Math.round(item.protein * item.quantity)}غ، ك ${Math.round(item.carbs * item.quantity)}غ، د ${Math.round(item.fat * item.quantity)}غ`;
      const edit = document.createElement('button'); edit.type = 'button'; edit.textContent = 'تعديل'; edit.addEventListener('click', () => { const quantity = Number(prompt('الكمية (عدد الحصص):', item.quantity)); if (quantity > 0) { item.quantity = quantity; save(); render(); } });
      const remove = document.createElement('button'); remove.type = 'button'; remove.textContent = 'حذف'; remove.addEventListener('click', () => { log.items.splice(index, 1); save(); render(); });
      row.append(info, edit, remove); list.append(row);
    });
    document.querySelector('#eaten-calories').textContent = Math.round(totals.calories);
    document.querySelector('#eaten-protein').textContent = Math.round(totals.protein);
    document.querySelector('#eaten-carbs').textContent = Math.round(totals.carbs);
    document.querySelector('#eaten-fat').textContent = Math.round(totals.fat);
    document.querySelector('#eaten-water').textContent = log.water;
  }
  foodForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const food = foods.find((item) => item.name === search.value);
    const quantity = Number(quantityInput.value);
    if (!food) {
      foodError.textContent = 'نوع الطعام غير معروف. اختر طعاماً من القائمة المتاحة.';
      search.setAttribute('aria-invalid', 'true');
      search.focus();
      return;
    }
    foodError.textContent = '';
    search.removeAttribute('aria-invalid');
    if (!Number.isFinite(quantity) || quantity < Number(quantityInput.min) || quantity > Number(quantityInput.max)) {
      foodError.textContent = `عدد الحصص يجب أن يكون بين ${quantityInput.min} و${quantityInput.max}.`;
      quantityInput.setAttribute('aria-invalid', 'true');
      quantityInput.focus();
      return;
    }
    quantityInput.removeAttribute('aria-invalid');
    log.items.push({ ...food, quantity }); foodForm.reset(); quantityInput.value = 1; save(); render();
  });
  search.addEventListener('input', () => {
    foodError.textContent = '';
    search.removeAttribute('aria-invalid');
  });
  quantityInput.addEventListener('input', () => {
    foodError.textContent = '';
    quantityInput.removeAttribute('aria-invalid');
  });
  document.querySelector('#water-add').addEventListener('click', () => { log.water += 250; save(); render(); });
  document.querySelector('#water-remove').addEventListener('click', () => { log.water = Math.max(0, log.water - 250); save(); render(); });
  render();
}

const themeButtons = document.querySelectorAll('.theme-toggle');
const savedTheme = localStorage.getItem('sehaty-theme');
const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;

function setTheme(theme) {
  document.documentElement.dataset.theme = theme;
  themeButtons.forEach((button) => {
    const isDark = theme === 'dark';
    button.setAttribute('aria-pressed', String(isDark));
    button.innerHTML = isDark ? '☀ <span>الوضع الفاتح</span>' : '☾ <span>الوضع الداكن</span>';
  });
}

setTheme(savedTheme || (prefersDark ? 'dark' : 'light'));
themeButtons.forEach((button) => {
  button.addEventListener('click', () => {
    const nextTheme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    localStorage.setItem('sehaty-theme', nextTheme);
    setTheme(nextTheme);
  });
});

document.querySelectorAll('[data-toggle-password]').forEach((button) => {
  button.addEventListener('click', () => {
    const password = document.getElementById(button.getAttribute('aria-controls'));
    const isVisible = password.type === 'text';
    password.type = isVisible ? 'password' : 'text';
    button.textContent = isVisible ? 'إظهار' : 'إخفاء';
    button.setAttribute('aria-pressed', String(!isVisible));
  });
});

const accountForm = document.querySelector('[data-account-form]');
if (accountForm) {
  const status = accountForm.querySelector('[data-form-status]');
  const password = accountForm.querySelector('#password');
  const confirmation = accountForm.querySelector('#password-confirm');

  if (password && confirmation) {
    const validatePasswords = () => {
      confirmation.setCustomValidity(password.value === confirmation.value ? '' : 'كلمتا المرور غير متطابقتين.');
    };
    password.addEventListener('input', validatePasswords);
    confirmation.addEventListener('input', validatePasswords);
  }

  accountForm.addEventListener('submit', (event) => {
    event.preventDefault();
    if (accountForm.closest('main') && location.pathname.endsWith('login.html')) {
      sessionStorage.setItem('sehaty-demo-session', 'active');
      location.href = 'dashboard.html';
      return;
    }
    status.textContent = 'هذه واجهة تجريبية فقط؛ لم يتم إرسال بياناتك أو إنشاء حساب.';
  });
}
