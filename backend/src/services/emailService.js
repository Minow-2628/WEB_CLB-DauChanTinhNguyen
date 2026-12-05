import transporter from '../config/email.js';

export const sendApprovalEmail = async (email, fullName) => {
    if (!process.env.EMAIL_USER || !process.env.EMAIL_APP_PASSWORD) {
        throw new Error('Chua cau hinh Gmail trong file .env');
    }

    const mailOptions = {
        from: `"CLB Doi Chan Tinh Nguyen" <${process.env.EMAIL_USER}>`,
        to: email,
        subject: 'Thong bao trung tuyen thanh vien CLB',
        html: `
            <div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;padding:25px;color:#263238">
                <h2 style="color:#087f8c">CHUC MUNG BAN!</h2>
                <p>Xin chao <strong>${fullName}</strong>,</p>
                <p>Ban da chinh thuc duoc duyet tro thanh thanh vien cua
                <strong>CLB Doi Chan Tinh Nguyen</strong>.</p>
                <p>Tu bay gio, ban co the dang nhap vao he thong de theo doi
                hoat dong va dang ky tham gia cac chuong trinh cua CLB.</p>
                <p>Hay dang nhap bang email va mat khau da dang ky.</p>
                <p style="margin-top:25px">Than men,<br>
                <strong>Ban Chu Nhiem CLB Doi Chan Tinh Nguyen</strong></p>
            </div>
        `
    };

    return await transporter.sendMail(mailOptions);
};
