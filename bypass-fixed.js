// Bypass Link4m - FIXED v2
// Vấn đề v1: dựng lại form bằng data-code CŨ trên trang -> server /links/check-captcha
// từ chối. Trong luồng chính, link4m lấy `code` MỚI từ response của
// /api/campaign/get-advertise (field "form") và nhét vào #captcha-html-wrapper.
// Bản này:
//  1. Nếu link4m ĐÃ đổ form (#main-form) vào wrapper -> giữ nguyên, chỉ bỏ quảng cáo/loader.
//  2. Nếu chưa có form -> tự dựng form KHỚP server, ưu tiên lấy `code` mới từ input
//     có sẵn, fallback data-code; tự chọn reCAPTCHA/hCaptcha theo trang.
(function () {
    'use strict';

    function build() {
        var wrapper = $('#captcha-html-wrapper');
        if (!wrapper.length) {
            console.warn('[Bypass] Không tìm thấy #captcha-html-wrapper — đợi thêm...');
            return;
        }

        // Bỏ quảng cáo + loader (phần "bypass" thật sự)
        $('#advertise-html-wrapper').remove();
        wrapper.find('.loader').remove();

        // link4m đã có form sẵn -> để nguyên (form đó đúng với server)
        if (wrapper.find('#main-form').length) {
            return;
        }

        // Chưa có form -> dựng form tương thích
        var alias = wrapper.data('alias') || '';
        // Ưu tiên code MỚI từ input có sẵn (nếu có), fallback data-code ban đầu
        var code = wrapper.find('input[name="code"]').val() || wrapper.data('code') || '';
        var useHcaptcha = wrapper.find('#hcaptcha').length > 0
            && typeof hcaptcha !== 'undefined'
            && typeof hcaptcha_key !== 'undefined';

        var form = $('<form>', { id: 'main-form', method: 'post' });

        if (useHcaptcha) {
            form.append($('<div>', { id: 'hcaptcha', class: 'h-captcha', 'data-callback': 'recaptcha_callback' }));
        } else {
            form.append($('<div>', { id: 'recaptcha', class: 'g-recaptcha', 'data-callback': 'recaptcha_callback' }));
        }
        form.append($('<input>', { type: 'hidden', id: 'alias', name: 'alias' }).val(alias));
        form.append($('<input>', { type: 'hidden', id: 'code', name: 'code' }).val(code));
        form.append(
            $('<div>', { class: 'form-group' }).append(
                $('<a>', { class: 'btn btn-success disabled get-link', target: '_blank', rel: 'noopener noreferrer nofollow' })
                    .html('Click vào đây để tiếp tục')
            )
        );

        wrapper.append(form);

        function render() {
            if (useHcaptcha) {
                if (typeof hcaptcha !== 'undefined' && typeof hcaptcha_key !== 'undefined') {
                    var hc = hcaptcha.render('hcaptcha', { sitekey: hcaptcha_key });
                    wrapper.find('#hcaptcha').data('captcha-id', hc);
                } else {
                    setTimeout(render, 1000);
                }
            } else {
                if (typeof grecaptcha !== 'undefined' && typeof recaptcha_key !== 'undefined') {
                    var id = grecaptcha.render('recaptcha', { sitekey: recaptcha_key });
                    wrapper.find('#recaptcha').data('recaptcha-id', id);
                } else {
                    setTimeout(render, 1000);
                }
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
