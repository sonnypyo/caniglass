if (navigator.clipboard?.writeText) {
  for (const button of document.querySelectorAll('.command button')) {
    const label = button.textContent;
    const korean = document.documentElement.lang === 'ko';
    button.hidden = false;
    button.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(button.previousElementSibling.textContent);
        button.textContent = korean ? '복사됨' : 'Copied';
      } catch {
        button.textContent = korean ? '직접 선택해 복사하세요' : 'Select and copy manually';
      }
      setTimeout(() => { button.textContent = label; }, 2400);
    });
  }
}
