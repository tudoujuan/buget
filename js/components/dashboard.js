const Dashboard = {
    template: `
        <div>
            <el-row :gutter="20">
                <el-col :span="6">
                    <el-card class="stat-card">
                        <el-icon :size="30" color="#409eff"><Coin /></el-icon>
                        <div class="stat-value" style="color: #409eff">{{ totalBudget }}</div>
                        <div class="stat-label">年度预算总额</div>
                    </el-card>
                </el-col>
                <el-col :span="6">
                    <el-card class="stat-card">
                        <el-icon :size="30" color="#67c23a"><Money /></el-icon>
                        <div class="stat-value" style="color: #67c23a">{{ totalUsed }}</div>
                        <div class="stat-label">已使用金额</div>
                    </el-card>
                </el-col>
                <el-col :span="6">
                    <el-card class="stat-card">
                        <el-icon :size="30" color="#e6a23c"><Wallet /></el-icon>
                        <div class="stat-value" style="color: #e6a23c">{{ totalRemaining }}</div>
                        <div class="stat-label">剩余预算</div>
                    </el-card>
                </el-col>
                <el-col :span="6">
                    <el-card class="stat-card">
                        <el-icon :size="30" color="#f56c6c"><TrendCharts /></el-icon>
                        <div class="stat-value" style="color: #f56c6c">{{ budgetProgress }}%</div>
                        <div class="stat-label">预算执行率</div>
                    </el-card>
                </el-col>
            </el-row>

            <el-row :gutter="20" style="margin-top: 20px;">
                <el-col :span="12">
                    <el-card>
                        <template #header>
                            <span>预算使用趋势</span>
                        </template>
                        <div class="chart-container">
                            <canvas ref="trendChart"></canvas>
                        </div>
                    </el-card>
                </el-col>
                <el-col :span="12">
                    <el-card>
                        <template #header>
                            <span>费用分类占比</span>
                        </template>
                        <div class="chart-container">
                            <canvas ref="categoryChart"></canvas>
                        </div>
                    </el-card>
                </el-col>
            </el-row>

            <el-row :gutter="20" style="margin-top: 20px;">
                <el-col :span="24">
                    <el-card>
                        <template #header>
                            <span>预算执行进度</span>
                        </template>
                        <div v-if="departmentBudgets.length === 0">
                            <el-empty description="暂无预算数据" />
                        </div>
                        <div v-else>
                            <div v-for="item in departmentBudgets" :key="item.departmentId" class="progress-item">
                                <div class="progress-header">
                                    <span>{{ item.departmentName }}</span>
                                    <span>{{ Utils.formatMoney(item.used) }} / {{ Utils.formatMoney(item.budget) }}</span>
                                </div>
                                <el-progress 
                                    :percentage="item.progress" 
                                    :status="item.progress > 90 ? 'exception' : item.progress > 70 ? 'warning' : ''"
                                />
                            </div>
                        </div>
                    </el-card>
                </el-col>
            </el-row>

            <el-row :gutter="20" style="margin-top: 20px;">
                <el-col :span="12">
                    <el-card>
                        <template #header>
                            <span>最近报销记录</span>
                        </template>
                        <el-table :data="recentExpenses" style="width: 100%">
                            <el-table-column prop="date" label="日期" width="120">
                                <template #default="{ row }">
                                    {{ Utils.formatDate(row.date) }}
                                </template>
                            </el-table-column>
                            <el-table-column prop="categoryType" label="类型" width="100">
                                <template #default="{ row }">
                                    {{ Utils.getCategoryNameByType(row.categoryType) }}
                                </template>
                            </el-table-column>
                            <el-table-column prop="amount" label="金额" width="120">
                                <template #default="{ row }">
                                    {{ Utils.formatMoney(row.amount) }}
                                </template>
                            </el-table-column>
                            <el-table-column prop="status" label="状态">
                                <template #default="{ row }">
                                    <el-tag :type="Utils.getStatusBadge(row.status).type">
                                        {{ Utils.getStatusBadge(row.status).text }}
                                    </el-tag>
                                </template>
                            </el-table-column>
                        </el-table>
                    </el-card>
                </el-col>
                <el-col :span="12">
                    <el-card>
                        <template #header>
                            <span>最近预算调整</span>
                        </template>
                        <el-table :data="recentAdjustments" style="width: 100%">
                            <el-table-column prop="createdAt" label="日期" width="120">
                                <template #default="{ row }">
                                    {{ Utils.formatDate(row.createdAt) }}
                                </template>
                            </el-table-column>
                            <el-table-column prop="type" label="类型" width="100">
                                <template #default="{ row }">
                                    <el-tag :type="Utils.getAdjustmentTypeBadge(row.type).type">
                                        {{ Utils.getAdjustmentTypeBadge(row.type).text }}
                                    </el-tag>
                                </template>
                            </el-table-column>
                            <el-table-column prop="amount" label="金额" width="120">
                                <template #default="{ row }">
                                    {{ Utils.formatMoney(row.amount) }}
                                </template>
                            </el-table-column>
                            <el-table-column prop="reason" label="原因" show-overflow-tooltip />
                        </el-table>
                    </el-card>
                </el-col>
            </el-row>
        </div>
    `,
    setup() {
        const trendChart = ref(null);
        const categoryChart = ref(null);
        const currentYear = Utils.getCurrentYear();

        const totalBudget = computed(() => {
            const archives = Storage.get(Storage.KEYS.BUDGET_ARCHIVES);
            const yearlyArchive = archives.find(a => a.year === currentYear && !a.month);
            if (yearlyArchive && yearlyArchive.items) {
                return yearlyArchive.items.reduce((sum, item) => sum + (item.budget || 0), 0);
            }
            return 0;
        });

        const totalUsed = computed(() => {
            const expenses = Storage.get(Storage.KEYS.EXPENSES);
            const yearExpenses = expenses.filter(e => {
                const date = new Date(e.date);
                return date.getFullYear() === currentYear && e.status === 'completed';
            });
            return yearExpenses.reduce((sum, e) => sum + (e.amount || 0), 0);
        });

        const totalRemaining = computed(() => {
            return totalBudget.value - totalUsed.value;
        });

        const budgetProgress = computed(() => {
            if (totalBudget.value === 0) return 0;
            return Math.round((totalUsed.value / totalBudget.value) * 100);
        });

        const departmentBudgets = computed(() => {
            const archives = Storage.get(Storage.KEYS.BUDGET_ARCHIVES);
            const yearlyArchive = archives.find(a => a.year === currentYear && !a.month);
            const departments = Storage.get(Storage.KEYS.DEPARTMENTS);
            
            if (!yearlyArchive || !yearlyArchive.items) return [];

            const deptBudgets = {};
            yearlyArchive.items.forEach(item => {
                if (!deptBudgets[item.departmentId]) {
                    deptBudgets[item.departmentId] = {
                        departmentId: item.departmentId,
                        departmentName: Utils.getDepartmentName(item.departmentId),
                        budget: 0,
                        used: 0
                    };
                }
                deptBudgets[item.departmentId].budget += item.budget || 0;
            });

            const expenses = Storage.get(Storage.KEYS.EXPENSES);
            const yearExpenses = expenses.filter(e => {
                const date = new Date(e.date);
                return date.getFullYear() === currentYear && e.status === 'completed';
            });

            yearExpenses.forEach(e => {
                if (deptBudgets[e.departmentId]) {
                    deptBudgets[e.departmentId].used += e.amount || 0;
                }
            });

            return Object.values(deptBudgets).map(item => ({
                ...item,
                progress: item.budget > 0 ? Math.round((item.used / item.budget) * 100) : 0
            }));
        });

        const recentExpenses = computed(() => {
            const expenses = Storage.get(Storage.KEYS.EXPENSES);
            return expenses
                .sort((a, b) => new Date(b.date) - new Date(a.date))
                .slice(0, 5);
        });

        const recentAdjustments = computed(() => {
            const adjustments = Storage.get(Storage.KEYS.BUDGET_ADJUSTMENTS);
            return adjustments
                .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
                .slice(0, 5);
        });

        const initTrendChart = () => {
            if (!trendChart.value) return;
            
            const ctx = trendChart.value.getContext('2d');
            const months = ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'];
            
            const expenses = Storage.get(Storage.KEYS.EXPENSES);
            const monthlyData = new Array(12).fill(0);
            
            expenses.forEach(e => {
                if (e.status === 'completed') {
                    const date = new Date(e.date);
                    if (date.getFullYear() === currentYear) {
                        monthlyData[date.getMonth()] += e.amount || 0;
                    }
                }
            });

            new Chart(ctx, {
                type: 'line',
                data: {
                    labels: months,
                    datasets: [{
                        label: '月度费用',
                        data: monthlyData,
                        borderColor: '#409eff',
                        backgroundColor: 'rgba(64, 158, 255, 0.1)',
                        fill: true,
                        tension: 0.4
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: {
                            display: false
                        }
                    },
                    scales: {
                        y: {
                            beginAtZero: true
                        }
                    }
                }
            });
        };

        const initCategoryChart = () => {
            if (!categoryChart.value) return;
            
            const ctx = categoryChart.value.getContext('2d');
            const categories = Storage.get(Storage.KEYS.CATEGORIES);
            const expenses = Storage.get(Storage.KEYS.EXPENSES);
            
            const categoryData = {};
            categories.forEach(c => {
                categoryData[c.type] = 0;
            });

            expenses.forEach(e => {
                if (e.status === 'completed') {
                    const date = new Date(e.date);
                    if (date.getFullYear() === currentYear && categoryData[e.categoryType] !== undefined) {
                        categoryData[e.categoryType] += e.amount || 0;
                    }
                }
            });

            const labels = [];
            const data = [];
            const colors = [
                '#409eff', '#67c23a', '#e6a23c', '#f56c6c', '#909399', '#06c6ae'
            ];

            Object.keys(categoryData).forEach((type, index) => {
                if (categoryData[type] > 0) {
                    labels.push(Utils.getCategoryNameByType(type));
                    data.push(categoryData[type]);
                }
            });

            if (data.length === 0) {
                labels.push('暂无数据');
                data.push(1);
            }

            new Chart(ctx, {
                type: 'doughnut',
                data: {
                    labels,
                    datasets: [{
                        data,
                        backgroundColor: colors.slice(0, labels.length)
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: {
                            position: 'right'
                        }
                    }
                }
            });
        };

        onMounted(() => {
            nextTick(() => {
                initTrendChart();
                initCategoryChart();
            });
        });

        return {
            trendChart,
            categoryChart,
            totalBudget,
            totalUsed,
            totalRemaining,
            budgetProgress,
            departmentBudgets,
            recentExpenses,
            recentAdjustments,
            Utils
        };
    }
};

app.component('Dashboard', Dashboard);
