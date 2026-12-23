/* A static, transparent contact flow: this site never stores or transmits form data. */
const form = document.querySelector('#briefForm');
if (form) {
  form.addEventListener('submit', event => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    const data = new FormData(form);
    const subject = 'Новый проект: ' + data.get('topic');
    const body = 'Имя: ' + data.get('name') + '\nКонтакт: ' + data.get('contact') +
      '\nЗадача: ' + data.get('topic') + '\n\n' + data.get('message');
    const status = document.querySelector('#briefStatus');
    status.textContent = 'Письмо подготовлено. Проверьте его в своей почте и нажмите «Отправить».';
    window.location.href = 'mailto:peter.lossev@gmail.com?subject=' + encodeURIComponent(subject) +
      '&body=' + encodeURIComponent(body);
  });
}
