/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
    return knex.schema.createTable('c2c_user_bank_details', function (table) {
        table.specificType('id', 'int(11) NOT NULL AUTO_INCREMENT').primary().comment("primary key");
        table.integer('user_id', 11).comment("FK->c2c_users.id");
        table.foreign('user_id').references('id').inTable('c2c_users').onDelete('CASCADE').onUpdate('NO ACTION');
        table.string('bank_name', 100).notNullable();
        table.string('bank_account_no', 25).notNullable();
        table.string('sort_code', 25).notNullable();
        table.datetime('created_at').notNullable().defaultTo(knex.fn.now());
        table.dateTime("updated_at").nullable();
    })

};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
    return knex.schema.dropTable('c2c_user_bank_details');
};
