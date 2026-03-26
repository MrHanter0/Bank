const express = require('express');
const router = express.Router();
const { User } = require('../database/models/User');
const { Credit } = require('../database/models/Credit');
const { Employee } = require('../database/models/Employee');
const { Op } = require('sequelize');

// Получить всех клиентов с кредитной нагрузкой
router.get('/clients-with-credits', async (req, res) => {
    try {
        const clients = await User.findAll({
            attributes: { exclude: ['password'] },
            include: [
                {
                    model: Credit,
                    as: 'Credits',
                    include: [
                        {
                            model: Employee,
                            as: 'RiskManager',
                            attributes: ['id', 'firstName', 'lastName', 'email']
                        }
                    ]
                }
            ]
        });

        // Фильтруем только тех, у кого есть активные кредиты
        const clientsWithCredits = clients.filter(u => u.Credits && u.Credits.length > 0);

        res.json(clientsWithCredits);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Ошибка сервера' });
    }
});

// Группировка по уровню нагрузки
router.get('/clients-by-risk/:level', async (req, res) => {
    try {
        const { level } = req.params;
        
        const clients = await User.findAll({
            where: { debtLoad: level },
            attributes: { exclude: ['password'] },
            include: [
                {
                    model: Credit,
                    as: 'Credits',
                    include: [
                        {
                            model: Employee,
                            as: 'RiskManager',
                            attributes: ['id', 'firstName', 'lastName']
                        }
                    ]
                }
            ]
        });

        res.json(clients);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Ошибка сервера' });
    }
});

// Детали клиента
router.get('/client/:id', async (req, res) => {
    try {
        const { id } = req.params;

        const client = await User.findByPk(id, {
            attributes: { exclude: ['password'] },
            include: [
                {
                    model: Credit,
                    as: 'Credits',
                    include: [
                        {
                            model: Employee,
                            as: 'RiskManager',
                            attributes: ['id', 'firstName', 'lastName', 'email', 'position']
                        }
                    ]
                }
            ]
        });

        if (!client) {
            return res.status(404).json({ error: 'Клиент не найден' });
        }

        res.json(client);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Ошибка сервера' });
    }
});

// Статистика для отчета
router.get('/stats', async (req, res) => {
    try {
        const totalClients = await User.count({ where: { role: 'client' } });
        const clientsWithCredits = await User.count({
            include: [{ model: Credit, as: 'Credits', where: { isActive: true } }]
        });
        const greenLevel = await User.count({ where: { debtLoad: 'green' } });
        const yellowLevel = await User.count({ where: { debtLoad: 'yellow' } });
        const redLevel = await User.count({ where: { debtLoad: 'red' } });
        const totalCreditsAmount = await Credit.sum('amount', { where: { isActive: true } });

        res.json({
            totalClients,
            clientsWithCredits,
            greenLevel,
            yellowLevel,
            redLevel,
            totalCreditsAmount: totalCreditsAmount || 0
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Ошибка сервера' });
    }
});

module.exports = router;