/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
    return knex.schema.createTable('c2c_replies', function (table) {
        table.specificType('id', 'int(11) NOT NULL AUTO_INCREMENT').primary().comment("primary key");
        table.enum('type', ['enquiry', 'support']).defaultTo(null);
        table.integer('enquiry_id', 11).defaultTo(null);
        table.foreign('enquiry_id').references('id').inTable('c2c_B2B_enquires').onDelete('CASCADE').onUpdate('NO ACTION');
        table.integer('support_id', 11).defaultTo(null);
        table.foreign('support_id').references('id').inTable('c2c_supports').onDelete('CASCADE').onUpdate('NO ACTION');
        table.text('reply');
        table.datetime('created_at').notNullable().defaultTo(knex.fn.now());

    })

};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
    return knex.schema.dropTable('c2c_replies');
};
