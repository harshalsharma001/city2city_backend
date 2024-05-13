/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
    return knex.schema.createTable('c2c_B2B_enquires', function (table) {
        table.specificType('id', 'int(11) NOT NULL AUTO_INCREMENT').primary().comment("primary key");
        table.integer('B2B_category_id', 11).comment("FK->c2c_master_data.id");
        table.foreign('B2B_category_id').references('id').inTable('c2c_master_data').onDelete('CASCADE').onUpdate('NO ACTION');
        table.text('description').notNullable();
        table.string('full_name', 100).notNullable();
        table.string('email', 150).notNullable();
        table.string('dial_code', 10).notNullable();
        table.string('phone_number', 20).notNullable();
        table.string('country_code', 10).notNullable();
        table.datetime('created_at').notNullable().defaultTo(knex.fn.now());
        table.dateTime("updated_at").nullable();
    })
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
    return knex.schema.dropTable('c2c_B2B_enquires');
};
