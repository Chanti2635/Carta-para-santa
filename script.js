const form = document.getElementById('letterForm');
const nameInput = document.getElementById('name');
const ageInput = document.getElementById('age');
const greetingInput = document.getElementById('greeting');
const messageInput = document.getElementById('message');
const themeInput = document.getElementById('theme');
const giftInput = document.getElementById('giftInput');
const giftList = document.getElementById('giftList');
const preview = document.getElementById('preview');
const previewGreeting = document.getElementById('previewGreeting');
const previewName = document.getElementById('previewName');
const previewMessage = document.getElementById('previewMessage');
const previewGifts = document.getElementById('previewGifts');
const previewSignature = document.getElementById('previewSignature');
let gifts = [];

function updatePreview() {
  const name = nameInput.value.trim() || 'Tu nombre';
  previewGreeting.textContent = greetingInput.value;
  previewName.textContent = `¡Hola! Soy ${name}${ageInput.value ? ` y tengo ${ageInput.value} años` : ''}.`;
  previewMessage.textContent = messageInput.value.trim() || 'Tu carta aparecerá aquí mientras la escribes. Cuéntale a Santa tus deseos y las cosas bonitas que viviste este año.';
  previewSignature.textContent = `${name} ✍️`;
  previewGifts.innerHTML = gifts.length
    ? '<strong>Mi lista de deseos:</strong><ul>' + gifts.map(g => `<li>${escapeHTML(g)}</li>`).join('') + '</ul>'
    : '';
  preview.className = `letter ${themeInput.value}`;
}

function escapeHTML(text) {
  return text.replace(/[&<>"']/g, char => ({
    '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'
  }[char]));
}

function renderGifts() {
  giftList.innerHTML = '';
  gifts.forEach((gift, index) => {
    const li = document.createElement('li');
    li.textContent = gift;
    const remove = document.createElement('button');
    remove.textContent = 'Quitar';
    remove.className = 'remove-gift';
    remove.type = 'button';
    remove.setAttribute('aria-label', `Quitar ${gift}`);
    remove.addEventListener('click', () => {
      gifts.splice(index, 1);
      renderGifts();
      updatePreview();
    });
    li.appendChild(remove);
    giftList.appendChild(li);
  });
}

document.getElementById('addGift').addEventListener('click', () => {
  const value = giftInput.value.trim();
  if (!value) return;
  if (gifts.length >= 8) {
    alert('Puedes agregar hasta 8 regalos.');
    return;
  }
  gifts.push(value);
  giftInput.value = '';
  renderGifts();
  updatePreview();
});
giftInput.addEventListener('keydown', event => {
  if (event.key === 'Enter') {
    event.preventDefault();
    document.getElementById('addGift').click();
  }
});

[nameInput, ageInput, greetingInput, messageInput, themeInput].forEach(el => {
  el.addEventListener('input', updatePreview);
  el.addEventListener('change', updatePreview);
});

form.addEventListener('submit', event => {
  event.preventDefault();
  updatePreview();
  preview.scrollIntoView({behavior:'smooth', block:'center'});
});

document.getElementById('print').addEventListener('click', () => window.print());

document.getElementById('download').addEventListener('click', () => {
  updatePreview();
  const content = preview.innerHTML;
  const styles = Array.from(document.styleSheets).map(sheet => {
    try { return Array.from(sheet.cssRules).map(rule => rule.cssText).join(''); }
    catch { return ''; }
  }).join('');
  const doc = `<!DOCTYPE html><html lang="es"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width"><title>Carta para Santa</title><style>${styles}body{background:white;padding:20px}.letter{max-width:650px;margin:auto}</style></head><body><article class="${preview.className}">${content}</article></body></html>`;
  const blob = new Blob([doc], {type:'text/html;charset=utf-8'});
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'mi-carta-para-santa.html';
  link.click();
  URL.revokeObjectURL(url);
});

document.getElementById('reset').addEventListener('click', () => {
  form.reset();
  gifts = [];
  renderGifts();
  updatePreview();
  document.getElementById('crear').scrollIntoView({behavior:'smooth'});
});

updatePreview();
