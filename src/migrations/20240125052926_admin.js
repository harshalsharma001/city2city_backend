/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
    return knex.schema
        .createTable('swiftvan_admin', function (table) {
            table.specificType('id', 'int(10) NOT NULL AUTO_INCREMENT').primary().comment("primary key");
            table.string('fullname', 50).notNullable();
            table.string('email', 150).notNullable();
            table.string('password', 100).notNullable();
            table.string('profile_img', 100).defaultTo(null);
            table.boolean('is_active').defaultTo(1).comment("1: yes, 0: no");
            table.timestamp('created_at').defaultTo(knex.fn.now());
            table.timestamp('updated_at').defaultTo(null);
        })
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
    return knex.schema.dropSchema('swiftvan_admin');
};
