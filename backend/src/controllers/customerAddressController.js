const customerAddressService = require(
    "../services/customerAddressService"
);

// Kiểm tra AddressID
const parseId = (value) => {
    const id = Number(value);

    if (
        !Number.isSafeInteger(id) ||
        id <= 0 ||
        id > 2147483647
    ) {
        return null;
    }

    return id;
};

// Kiểm tra dữ liệu địa chỉ
const validateAddress = (body) => {
    if (
        !body ||
        typeof body !== "object" ||
        Array.isArray(body)
    ) {
        return "Dữ liệu địa chỉ không hợp lệ!";
    }

    const {
        RecipientName,
        Phone,
        AddressDetail,
        Ward,
        District,
        Province,
        IsDefault
    } = body;

    if (
        typeof RecipientName !== "string" ||
        !RecipientName.trim() ||
        RecipientName.trim().length > 150
    ) {
        return "Tên người nhận không được để trống và tối đa 150 ký tự!";
    }

    if (
        typeof Phone !== "string" ||
        !Phone.trim() ||
        Phone.trim().length > 20
    ) {
        return "Số điện thoại không được để trống và tối đa 20 ký tự!";
    }

    if (
        typeof AddressDetail !== "string" ||
        !AddressDetail.trim() ||
        AddressDetail.trim().length > 500
    ) {
        return "Địa chỉ chi tiết không được để trống và tối đa 500 ký tự!";
    }

    const optionalFields = [
        {
            name: "Phường/Xã",
            value: Ward,
            max: 100
        },
        {
            name: "Quận/Huyện",
            value: District,
            max: 100
        },
        {
            name: "Tỉnh/Thành phố",
            value: Province,
            max: 100
        }
    ];

    for (const field of optionalFields) {
        if (
            field.value !== undefined &&
            field.value !== null &&
            (
                typeof field.value !== "string" ||
                field.value.trim().length > field.max
            )
        ) {
            return `${field.name} không hợp lệ hoặc vượt quá ${field.max} ký tự!`;
        }
    }

    if (
        IsDefault !== undefined &&
        typeof IsDefault !== "boolean" &&
        IsDefault !== 0 &&
        IsDefault !== 1
    ) {
        return "IsDefault phải là true, false, 0 hoặc 1!";
    }

    return null;
};

// Chuẩn hóa dữ liệu địa chỉ
const normalizeAddress = (body) => {
    return {
        RecipientName: body.RecipientName.trim(),
        Phone: body.Phone.trim(),
        AddressDetail: body.AddressDetail.trim(),
        Ward: body.Ward?.trim() || null,
        District: body.District?.trim() || null,
        Province: body.Province?.trim() || null,
        IsDefault: Boolean(body.IsDefault)
    };
};

// Xử lý lỗi Database
const handleDatabaseError = (res, error) => {
    console.error("Customer Address API Error:", error);

    if (error.message === "CUSTOMER_NOT_FOUND") {
        return res.status(404).json({
            success: false,
            message: "Không tìm thấy khách hàng!"
        });
    }

    if (error.number === 547) {
        return res.status(409).json({
            success: false,
            message: "Địa chỉ đang được sử dụng hoặc dữ liệu vi phạm ràng buộc!"
        });
    }

    if (error.number === 2601 || error.number === 2627) {
        return res.status(409).json({
            success: false,
            message: "Dữ liệu địa chỉ bị trùng lặp!"
        });
    }

    return res.status(500).json({
        success: false,
        message: "Lỗi máy chủ khi xử lý địa chỉ!"
    });
};

// GET /api/customers/me/addresses
const getMyAddresses = async (req, res) => {
    try {
        const customerId = req.customer.customerId;

        const addresses =
            await customerAddressService.getMyAddresses(
                customerId
            );

        return res.status(200).json({
            success: true,
            message: "Lấy danh sách địa chỉ thành công!",
            data: addresses
        });
    } catch (error) {
        return handleDatabaseError(res, error);
    }
};

// POST /api/customers/me/addresses
const createMyAddress = async (req, res) => {
    try {
        const customerId = req.customer.customerId;

        const validationError = validateAddress(req.body);

        if (validationError) {
            return res.status(400).json({
                success: false,
                message: validationError
            });
        }

        const addressData = normalizeAddress(req.body);

        const address =
            await customerAddressService.createMyAddress(
                customerId,
                addressData
            );

        return res.status(201).json({
            success: true,
            message: "Thêm địa chỉ giao hàng thành công!",
            data: address
        });
    } catch (error) {
        return handleDatabaseError(res, error);
    }
};

// PUT /api/customers/me/addresses/:id
const updateMyAddress = async (req, res) => {
    try {
        const customerId = req.customer.customerId;
        const addressId = parseId(req.params.id);

        if (!addressId) {
            return res.status(400).json({
                success: false,
                message: "AddressID không hợp lệ!"
            });
        }

        const validationError = validateAddress(req.body);

        if (validationError) {
            return res.status(400).json({
                success: false,
                message: validationError
            });
        }

        const addressData = normalizeAddress(req.body);

        const address =
            await customerAddressService.updateMyAddress(
                customerId,
                addressId,
                addressData
            );

        if (!address) {
            return res.status(404).json({
                success: false,
                message: "Không tìm thấy địa chỉ!"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Cập nhật địa chỉ giao hàng thành công!",
            data: address
        });
    } catch (error) {
        return handleDatabaseError(res, error);
    }
};

// DELETE /api/customers/me/addresses/:id
const deleteMyAddress = async (req, res) => {
    try {
        const customerId = req.customer.customerId;
        const addressId = parseId(req.params.id);

        if (!addressId) {
            return res.status(400).json({
                success: false,
                message: "AddressID không hợp lệ!"
            });
        }

        const deleted =
            await customerAddressService.deleteMyAddress(
                customerId,
                addressId
            );

        if (!deleted) {
            return res.status(404).json({
                success: false,
                message: "Không tìm thấy địa chỉ!"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Xóa địa chỉ giao hàng thành công!"
        });
    } catch (error) {
        return handleDatabaseError(res, error);
    }
};

// PATCH /api/customers/me/addresses/:id/default
const setDefaultAddress = async (req, res) => {
    try {
        const customerId = req.customer.customerId;
        const addressId = parseId(req.params.id);

        if (!addressId) {
            return res.status(400).json({
                success: false,
                message: "AddressID không hợp lệ!"
            });
        }

        const address =
            await customerAddressService.setDefaultAddress(
                customerId,
                addressId
            );

        if (!address) {
            return res.status(404).json({
                success: false,
                message: "Không tìm thấy địa chỉ!"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Thiết lập địa chỉ mặc định thành công!",
            data: address
        });
    } catch (error) {
        return handleDatabaseError(res, error);
    }
};

module.exports = {
    getMyAddresses,
    createMyAddress,
    updateMyAddress,
    deleteMyAddress,
    setDefaultAddress
};