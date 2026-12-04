const { sql, connectDB } = require("../config/database");

// Thực hiện transaction theo từng khách hàng
const withCustomerTransaction = async (customerId, callback) => {
    const pool = await connectDB();
    const transaction = new sql.Transaction(pool);

    await transaction.begin(sql.ISOLATION_LEVEL.SERIALIZABLE);

    try {
        // Khóa bản ghi khách hàng để tuần tự hóa
        // các thao tác thay đổi địa chỉ cá nhân
        const customer = await new sql.Request(transaction)
            .input("customerId", sql.Int, customerId)
            .query(`
                SELECT CustomerID
                FROM dbo.Customers WITH (UPDLOCK, HOLDLOCK)
                WHERE CustomerID = @customerId
            `);

        if (customer.recordset.length === 0) {
            throw new Error("CUSTOMER_NOT_FOUND");
        }

        const result = await callback(transaction);

        await transaction.commit();

        return result;
    } catch (error) {
        try {
            await transaction.rollback();
        } catch (rollbackError) {
            console.error("Rollback error:", rollbackError.message);
        }

        throw error;
    }
};

// Lấy danh sách địa chỉ cá nhân
const getMyAddresses = async (customerId) => {
    const pool = await connectDB();

    const result = await pool.request()
        .input("customerId", sql.Int, customerId)
        .query(`
            SELECT
                AddressID,
                CustomerID,
                RecipientName,
                Phone,
                AddressDetail,
                Ward,
                District,
                Province,
                IsDefault
            FROM dbo.Addresses
            WHERE CustomerID = @customerId
            ORDER BY IsDefault DESC, AddressID DESC
        `);

    return result.recordset;
};

// Tìm địa chỉ thuộc khách hàng
const findMyAddress = async (transaction, customerId, addressId) => {
    const result = await new sql.Request(transaction)
        .input("customerId", sql.Int, customerId)
        .input("addressId", sql.Int, addressId)
        .query(`
            SELECT *
            FROM dbo.Addresses
            WHERE CustomerID = @customerId
                AND AddressID = @addressId
        `);

    return result.recordset[0] || null;
};

// Bỏ chọn tất cả địa chỉ mặc định của khách hàng
const clearDefaultAddresses = async (transaction, customerId) => {
    await new sql.Request(transaction)
        .input("customerId", sql.Int, customerId)
        .query(`
            UPDATE dbo.Addresses
            SET IsDefault = 0
            WHERE CustomerID = @customerId
                AND IsDefault = 1
        `);
};

// Thêm địa chỉ mới
const createMyAddress = async (customerId, addressData) => {
    return withCustomerTransaction(customerId, async (transaction) => {
        const existing = await new sql.Request(transaction)
            .input("customerId", sql.Int, customerId)
            .query(`
                SELECT COUNT(*) AS Total
                FROM dbo.Addresses
                WHERE CustomerID = @customerId
            `);

        // Địa chỉ đầu tiên tự động là mặc định
        const isDefault =
            existing.recordset[0].Total === 0 ||
            Boolean(addressData.IsDefault);

        if (isDefault) {
            await clearDefaultAddresses(transaction, customerId);
        }

        const result = await new sql.Request(transaction)
            .input("customerId", sql.Int, customerId)
            .input("recipientName", sql.NVarChar(150), addressData.RecipientName)
            .input("phone", sql.NVarChar(20), addressData.Phone)
            .input("addressDetail", sql.NVarChar(500), addressData.AddressDetail)
            .input("ward", sql.NVarChar(100), addressData.Ward)
            .input("district", sql.NVarChar(100), addressData.District)
            .input("province", sql.NVarChar(100), addressData.Province)
            .input("isDefault", sql.Bit, isDefault)
            .query(`
                INSERT INTO dbo.Addresses (
                    CustomerID,
                    RecipientName,
                    Phone,
                    AddressDetail,
                    Ward,
                    District,
                    Province,
                    IsDefault
                )
                OUTPUT INSERTED.*
                VALUES (
                    @customerId,
                    @recipientName,
                    @phone,
                    @addressDetail,
                    @ward,
                    @district,
                    @province,
                    @isDefault
                )
            `);

        return result.recordset[0];
    });
};

// Cập nhật địa chỉ cá nhân
const updateMyAddress = async (
    customerId,
    addressId,
    addressData
) => {
    return withCustomerTransaction(customerId, async (transaction) => {
        const existing = await findMyAddress(
            transaction,
            customerId,
            addressId
        );

        if (!existing) {
            return null;
        }

        // Giữ nguyên địa chỉ mặc định hiện tại,
        // trừ khi khách hàng chọn địa chỉ khác làm mặc định
        const isDefault =
            Boolean(existing.IsDefault) ||
            Boolean(addressData.IsDefault);

        if (isDefault) {
            await clearDefaultAddresses(transaction, customerId);
        }

        const result = await new sql.Request(transaction)
            .input("customerId", sql.Int, customerId)
            .input("addressId", sql.Int, addressId)
            .input("recipientName", sql.NVarChar(150), addressData.RecipientName)
            .input("phone", sql.NVarChar(20), addressData.Phone)
            .input("addressDetail", sql.NVarChar(500), addressData.AddressDetail)
            .input("ward", sql.NVarChar(100), addressData.Ward)
            .input("district", sql.NVarChar(100), addressData.District)
            .input("province", sql.NVarChar(100), addressData.Province)
            .input("isDefault", sql.Bit, isDefault)
            .query(`
                UPDATE dbo.Addresses
                SET
                    RecipientName = @recipientName,
                    Phone = @phone,
                    AddressDetail = @addressDetail,
                    Ward = @ward,
                    District = @district,
                    Province = @province,
                    IsDefault = @isDefault
                OUTPUT INSERTED.*
                WHERE CustomerID = @customerId
                    AND AddressID = @addressId
            `);

        return result.recordset[0] || null;
    });
};

// Xóa địa chỉ cá nhân
const deleteMyAddress = async (customerId, addressId) => {
    return withCustomerTransaction(customerId, async (transaction) => {
        const existing = await findMyAddress(
            transaction,
            customerId,
            addressId
        );

        if (!existing) {
            return false;
        }

        await new sql.Request(transaction)
            .input("customerId", sql.Int, customerId)
            .input("addressId", sql.Int, addressId)
            .query(`
                DELETE FROM dbo.Addresses
                WHERE CustomerID = @customerId
                    AND AddressID = @addressId
            `);

        // Nếu xóa địa chỉ mặc định,
        // chọn địa chỉ mới nhất còn lại
        if (existing.IsDefault) {
            await clearDefaultAddresses(transaction, customerId);

            await new sql.Request(transaction)
                .input("customerId", sql.Int, customerId)
                .query(`
                    UPDATE dbo.Addresses
                    SET IsDefault = 1
                    WHERE CustomerID = @customerId
                        AND AddressID = (
                            SELECT TOP 1 AddressID
                            FROM dbo.Addresses
                            WHERE CustomerID = @customerId
                            ORDER BY AddressID DESC
                        )
                `);
        }

        return true;
    });
};

// Thiết lập địa chỉ mặc định
const setDefaultAddress = async (customerId, addressId) => {
    return withCustomerTransaction(customerId, async (transaction) => {
        const existing = await findMyAddress(
            transaction,
            customerId,
            addressId
        );

        if (!existing) {
            return null;
        }

        await clearDefaultAddresses(transaction, customerId);

        const result = await new sql.Request(transaction)
            .input("customerId", sql.Int, customerId)
            .input("addressId", sql.Int, addressId)
            .query(`
                UPDATE dbo.Addresses
                SET IsDefault = 1
                OUTPUT INSERTED.*
                WHERE CustomerID = @customerId
                    AND AddressID = @addressId
            `);

        return result.recordset[0] || null;
    });
};

module.exports = {
    getMyAddresses,
    createMyAddress,
    updateMyAddress,
    deleteMyAddress,
    setDefaultAddress
};