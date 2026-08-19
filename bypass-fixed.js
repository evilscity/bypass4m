// Bypass Link4m - FIXED version (thay cho file Code cũ trên GitHub)
// Nguyên nhân lỗi cũ: form dựng lại thiếu input ẩn `code`.
// Link4m's server cần cả alias + code + g-recaptcha-response ở /links/check-captcha.
// Bản này khớp với createDefaultRecaptcha() của chính link4m (xem /assets/v20/js/Default/Links/view.js).
(function () {
    'use strict';

    function build() {
        var wrapper = $('#captcha-html-wrapper');
        if (!wrapper.length) {
            console.warn('[Bypass] Không tìm thấy #captcha-html-wrapper — đợi thêm...');
            return;
        }

        var alias = wrapper.data('alias') || '';
        var code = wrapper.data('code') || '';

        var form = $('<form>', { id: 'main-form', method: 'post' });

        var recaptchaDiv = $('<div>', {
            id: 'recaptcha',
            class: 'g-recaptcha',
            'data-callback': 'recaptcha_callback'
        });
        form.append(recaptchaDiv);
        form.append($('<input>', { type: 'hidden', id: 'alias', name: 'alias' }).val(alias));
        form.append($('<input>', { type: 'hidden', id: 'code', name: 'code' }).val(code));
        form.append(
            $('<div>', { class: 'form-group' }).append(
                $('<a>', { class: 'btn btn-success disabled get-link', target: '_blank', rel: 'noopener noreferrer nofollow' })
                    .html('Click vào đây để tiếp tục')
            )
        );

        wrapper.empty().append(form);
        $('#advertise-html-wrapper').remove();

        function render() {
            if (typeof grecaptcha !== 'undefined' && typeof recaptcha_key !== 'undefined') {
                var id = grecaptcha.render('recaptcha', { sitekey: recaptcha_key });
                recaptchaDiv.data('recaptcha-id', id);
            } else {
                setTimeout(render, 1000);
            }
        }
        render();
    }

    function start() {
        if (typeof $ !== 'undefined' && document.querySelector('#captcha-html-wrapper')) {
            build();
        } else {
            setTimeout(start, 300);
        }
    }
    start();
})();
