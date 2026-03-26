const { sequelize } = require('../database/config');
const { User } = require('../database/models/User');
const { Employee } = require('../database/models/Employee');
const { Credit } = require('../database/models/Credit');
const bcrypt = require('bcrypt');

async function seedClients() {
    try {
        await sequelize.authenticate();
        console.log('🔌 Подключение к БД успешно');

        const hashedPassword = await bcrypt.hash('password123', 10);

        // Создаём 3 риск-менеджеров 
        const riskManagers = await Employee.bulkCreate([
            {
                firstName: 'Александр',
                lastName: 'Петров',
                email: 'petrov@bank.ru',
                password: hashedPassword,
                position: 'Риск-менеджер',
                specialization: 'Кредитные риски',
                experience: 5,
                gender: 'male',
                isRiskManager: true
            },
            {
                firstName: 'Елена',
                lastName: 'Сидорова',
                email: 'sidorova@bank.ru',
                password: hashedPassword,
                position: 'Риск-менеджер',
                specialization: 'Ипотечное кредитование',
                experience: 7,
                gender: 'female',
                isRiskManager: true
            },
            {
                firstName: 'Дмитрий',
                lastName: 'Волков',
                email: 'volkov@bank.ru',
                password: hashedPassword,
                position: 'Риск-менеджер',
                specialization: 'Автокредитование',
                experience: 4,
                gender: 'male',
                isRiskManager: true
            }
        ], { ignoreDuplicates: true });

        const managers = await Employee.findAll({ where: { isRiskManager: true } });
        console.log(` Риск-менеджеров: ${managers.length}`);

        const clientsSummary = [];

        // 4 клиента: потребительский кредит 
        for (let i = 0; i < 4; i++) {
            const user = await User.create({
                firstName: `Потребитель_${i + 1}`,
                lastName: 'Клиентов',
                email: `consumer${i + 1}@client.ru`,
                password: hashedPassword,
                phone: `+790000000${i}`,
                age: 25 + i * 5,
                role: 'client',
                accessLevel: 'basic',
                cardType: ['Visa', 'MasterCard', 'MIR'][i % 3],
                debtLoad: 'green',
                hasDebitCard: true,
                hasDeposit: false,
                creditScore: 650 + Math.floor(Math.random() * 100)
            });

            await Credit.create({
                userId: user.id,
                riskManagerId: managers[i % managers.length].id,
                type: 'consumer',
                amount: 50000 + Math.floor(Math.random() * 100000),
                term: 12,
                monthlyPayment: 5000,
                isActive: true
            });

            clientsSummary.push({ name: user.firstName, type: 'Потребительский кредит', debtLoad: 'green' });
        }

        //  3 клиента: ипотека 15 лет
        for (let i = 0; i < 3; i++) {
            const user = await User.create({
                firstName: `Ипотечник_${i + 1}`,
                lastName: 'Клиентов',
                email: `mortgage${i + 1}@client.ru`,
                password: hashedPassword,
                phone: `+790000001${i}`,
                age: 30 + i * 3,
                role: 'client',
                accessLevel: 'premium',
                cardType: ['Visa', 'MasterCard', 'MIR'][i % 3],
                debtLoad: 'yellow',
                hasDebitCard: true,
                hasDeposit: false,
                creditScore: 700 + Math.floor(Math.random() * 80)
            });

            await Credit.create({
                userId: user.id,
                riskManagerId: managers[i % managers.length].id,
                type: 'mortgage',
                amount: 3000000 + Math.floor(Math.random() * 2000000),
                term: 180,
                monthlyPayment: 35000,
                isActive: true
            });

            clientsSummary.push({ name: user.firstName, type: 'Ипотека 15 лет', debtLoad: 'yellow' });
        }

        //  2 клиента: автокредит 
        for (let i = 0; i < 2; i++) {
            const user = await User.create({
                firstName: `Автолюбитель_${i + 1}`,
                lastName: 'Клиентов',
                email: `auto${i + 1}@client.ru`,
                password: hashedPassword,
                phone: `+790000002${i}`,
                age: 28 + i * 2,
                role: 'client',
                accessLevel: 'basic',
                cardType: ['Visa', 'MasterCard'][i % 2],
                debtLoad: 'yellow', 
                hasDebitCard: true,
                hasDeposit: false,
                creditScore: 680 + Math.floor(Math.random() * 70)
            });

            await Credit.create({
                userId: user.id,
                riskManagerId: managers[i % managers.length].id,
                type: 'auto',
                amount: 800000 + Math.floor(Math.random() * 400000),
                term: 60,
                monthlyPayment: 18000,
                isActive: true
            });

            clientsSummary.push({ name: user.firstName, type: 'Автокредит', debtLoad: 'yellow' });
        }

        // 4 клиента: кредитная линия + вклад 
        for (let i = 0; i < 4; i++) {
            const user = await User.create({
                firstName: `Бизнес_${i + 1}`,
                lastName: 'Клиентов',
                email: `business${i + 1}@client.ru`,
                password: hashedPassword,
                phone: `+790000003${i}`,
                age: 35 + i * 3,
                role: 'client',
                accessLevel: 'vip',
                cardType: ['Visa', 'MasterCard', 'MIR'][i % 3],
                debtLoad: 'green',
                hasDebitCard: true,
                hasDeposit: true,
                creditScore: 750 + Math.floor(Math.random() * 50)
            });

            await Credit.create({
                userId: user.id,
                riskManagerId: managers[i % managers.length].id,
                type: 'creditLine',
                amount: 200000 + Math.floor(Math.random() * 300000),
                term: 36,
                monthlyPayment: 10000,
                isActive: true
            });

            clientsSummary.push({ name: user.firstName, type: 'Кредитная линия + вклад', debtLoad: 'green' });
        }

        //  5 клиентов: только дебетовые карты 
        for (let i = 0; i < 5; i++) {
            await User.create({
                firstName: `Дебетовый_${i + 1}`,
                lastName: 'Клиентов',
                email: `debit${i + 1}@client.ru`,
                password: hashedPassword,
                phone: `+790000004${i}`,
                age: 22 + i * 4,
                role: 'client',
                accessLevel: 'basic',
                cardType: ['Visa', 'MasterCard', 'MIR'][i % 3],
                debtLoad: 'green',
                hasDebitCard: true,
                hasDeposit: false,
                creditScore: 600 + Math.floor(Math.random() * 100)
            });

            clientsSummary.push({ name: `Дебетовый_${i + 1}`, type: 'Только дебетовая карта', debtLoad: 'green' });
        }

        console.log('\n === 18 клиентов успешно созданы! ===\n');
        console.table(clientsSummary);

        const totalUsers = await User.count();
        const totalCredits = await Credit.count();
        const totalManagers = await Employee.count({ where: { isRiskManager: true } });

        console.log('\n Итого:');
        console.log(`   Клиентов: ${totalUsers}`);
        console.log(`   Кредитов: ${totalCredits}`);
        console.log(`   Риск-менеджеров: ${totalManagers}`);

    } catch (error) {
        console.error(' Ошибка:', error);
    } finally {
        process.exit(0);
    }
}

seedClients();