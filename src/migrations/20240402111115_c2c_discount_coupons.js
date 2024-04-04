/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
    return knex.schema
        .createTable('c2c_discount_coupons', function (table) {
            table.specificType('id', 'int(11) NOT NULL AUTO_INCREMENT').primary().comment("primary key");
            table.string('coupon_code', 100).notNullable();
            table.string('coupon_desc', 150).notNullable();
            table.tinyint('type', 4).comment('1.flat 2.percent ');
            table.decimal('value', 5, 2).notNullable();
            table.tinyint('is_active', 4).defaultTo(1).comment('0:inactive, 1:active');
            table.date('expire_date').defaultTo(null);
            table.datetime('created_at').defaultTo(knex.fn.now());
            table.datetime('updated_at').defaultTo(null);
        })
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
    return knex.schema.dropSchema('c2c_discount_coupons');
};