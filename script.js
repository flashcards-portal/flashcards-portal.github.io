(() => {
    const trigger = document.querySelector('#open-apk-menu');
    const dialog = document.querySelector('#apk-dialog');
    const list = document.querySelector('#apk-list');
    const closeButton = dialog?.querySelector('.apk-dialog__close');

    if (!trigger || !dialog || !list) return;

    const showStatus = (message) => {
        list.replaceChildren();
        const status = document.createElement('p');
        status.className = 'apk-dialog__status';
        status.textContent = message;
        list.append(status);
    };

    async function directoryFiles(path) {
        const response = await fetch(path, { headers: { Accept: 'text/html' } });
        if (!response.ok) throw new Error(`Не удалось открыть ${path}`);
        const html = new DOMParser().parseFromString(await response.text(), 'text/html');
        return [...html.querySelectorAll('a[href]')]
            .map((link) => {
                try {
                    const url = new URL(link.getAttribute('href'), new URL(path, location.href));
                    if (url.origin !== location.origin || !url.pathname.startsWith(new URL(path, location.href).pathname)) return null;
                    return decodeURIComponent(url.pathname.split('/').filter(Boolean).at(-1) || '');
                } catch {
                    return null;
                }
            })
            .filter(Boolean);
    }

    async function findDescription(apkName, changesFiles) {
        const basename = apkName.replace(/\.apk$/i, '');
        const candidates = [apkName, `${basename}.txt`, `${basename}.md`, `${basename}.html`];
        const file = candidates.find((candidate) => changesFiles.some((entry) => entry.toLowerCase() === candidate.toLowerCase()));
        if (!file) return '';
        const response = await fetch(`apk_changes/${encodeURIComponent(file)}`);
        if (!response.ok) return '';
        const body = await response.text();
        if (/\.html$/i.test(file)) {
            return new DOMParser().parseFromString(body, 'text/html').body.textContent.trim();
        }
        return body.trim();
    }

    async function renderVersions() {
        showStatus('Загружаем список версий…');
        try {
            const [apkFiles, changeFiles] = await Promise.all([
                directoryFiles('apk/'),
                directoryFiles('apk_changes/').catch(() => []),
            ]);
            const versions = apkFiles.filter((name) => name.toLowerCase().endsWith('.apk'));
            versions.sort((a, b) => b.localeCompare(a, undefined, { numeric: true, sensitivity: 'base' }));

            if (!versions.length) {
                showStatus('Пока нет доступных APK-файлов.');
                return;
            }

            list.replaceChildren();
            for (const filename of versions) {
                const item = document.createElement('article');
                item.className = 'apk-version';

                const row = document.createElement('div');
                row.className = 'apk-version__row';
                const fileIcon = document.createElement('img');
                fileIcon.className = 'apk-version__icon';
                fileIcon.src = 'assets/svg/icon_10.svg';
                fileIcon.alt = '';
                const name = document.createElement('span');
                name.className = 'apk-version__file';
                name.textContent = filename;
                const download = document.createElement('a');
                download.className = 'apk-version__download';
                download.href = `apk/${encodeURIComponent(filename)}`;
                download.download = filename;
                download.setAttribute('aria-label', `Скачать ${filename}`);
                const icon = document.createElement('img');
                icon.src = 'assets/svg/icon_11.svg';
                icon.alt = '';
                download.append(icon);

                row.append(fileIcon, name, download);
                item.append(row);

                const description = await findDescription(filename, changeFiles);
                if (description) {
                    const details = document.createElement('details');
                    details.className = 'apk-version__changes';
                    const summary = document.createElement('summary');
                    summary.textContent = 'Изменения';
                    const text = document.createElement('div');
                    text.className = 'apk-version__description';
                    text.textContent = description;
                    details.append(summary, text);
                    item.append(details);
                }
                list.append(item);
            }
        } catch {
            showStatus('Не удалось загрузить список APK.');
        }
    }

    trigger.addEventListener('click', (event) => {
        event.preventDefault();
        if (!dialog.open) dialog.showModal();
        renderVersions();
    });
    closeButton?.addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', (event) => {
        if (event.target === dialog) dialog.close();
    });
})();
