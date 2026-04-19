const BudgetArchive = {
    template: `
        <div>
            <el-card class="card-container">
                <template #header>
                    <div class="action-bar">
                        <span>预算档案</span>
                        <div style="display: flex; gap: 10px;">
                            <el-button type="warning" @click="exportData">
                                <el-icon><Download /></el-icon>
                                导出数据
                            </el-button>
                            <el-button type="primary" @click="exportDetailData">
                                <el-icon><Document /></el-icon>
                                导出明细
                            </el-button>
                        </div>
                    </div>
                </template>

                <div class="search-bar">
                    <el-form :inline="true" :model="searchForm">
                        <el-form-item label="年度">
                            <el-select v-model="searchForm.year" placeholder="请选择年度" clearable>
                                <el-option v-for="year in availableYears" :key="year" :label="year" :value="year" />
                            </el-select>
                        </el-form-item>
                        <el-form-item label="类型">
                            <el-select v-model="searchForm.type" placeholder="请选择类型" clearable>
                                <el-option label="年度预算" value="yearly" />
                                <el-option label="月度预算" value="monthly" />
                            </el-select>
                        </el-form-item>
                        <el-form-item label="部门">
                            <el-select v-model="searchForm.departmentId" placeholder="请选择部门" clearable>
                                <el-option v-for="dept in departments" :key="dept.id" :label="dept.name" :value="dept.id" />
                            </el-select>
                        </el-form-item>
                        <el-form-item>
                            <el-button type="primary" @click="loadData">搜索</el-button>
                            <el-button @click="resetSearch">重置</el-button>
                        </el-form-item>
                    </el-form>
                </div>

                <el-table :data="tableData" style="width: 100%" v-loading="loading" row-key="id">
                    <el-table-column type="expand">
                        <template #default="{ row }">
                            <el-table :data="row.items" style="width: 100%">
                                <el-table-column prop="departmentId" label="部门" width="120">
                                    <template #default="{ row }">
                                        {{ Utils.getDepartmentName(row.departmentId) }}
                                    </template>
                                </el-table-column>
                                <el-table-column prop="categoryType" label="费用类别" width="100">
                                    <template #default="{ row }">
                                        {{ Utils.getCategoryNameByType(row.categoryType) }}
                                    </template>
                                </el-table-column>
                                <el-table-column prop="budget" label="预算金额" width="120">
                                    <template #default="{ row }">
                                        {{ Utils.formatMoney(row.budget) }}
                                    </template>
                                </el-table-column>
                                <el-table-column prop="used" label="已使用" width="120">
                                    <template #default="{ row }">
                                        {{ Utils.formatMoney(row.used || 0) }}
                                    </template>
                                </el-table-column>
                                <el-table-column prop="remaining" label="剩余预算" width="120">
                                    <template #default="{ row }">
                                        <span :class="(row.remaining !== undefined ? row.remaining : (row.budget - (row.used || 0))) < 0 ? 'amount-negative' : 'amount-positive'">
                                            {{ Utils.formatMoney(row.remaining !== undefined ? row.remaining : (row.budget - (row.used || 0))) }}
                                        </span>
                                    </template>
                                </el-table-column>
                                <el-table-column prop="progress" label="执行进度" width="150">
                                    <template #default="{ row }">
                                        <el-progress 
                                            :percentage="calculateProgress(row)" 
                                            :status="getProgressStatus(row)"
                                            :stroke-width="10"
                                        />
                                    </template>
                                </el-table-column>
                                <el-table-column label="操作" width="100">
                                    <template #default="{ row: item, $index }">
                                        <el-button type="warning" link @click="viewItemRelatedRecords(item, $parent.row)">
                                            关联记录
                                        </el-button>
                                    </template>
                                </el-table-column>
                            </el-table>
                        </template>
                    </el-table-column>
                    <el-table-column prop="year" label="年度" width="100" />
                    <el-table-column prop="month" label="月份" width="100">
                        <template #default="{ row }">
                            {{ row.month ? row.month + '月' : '全年' }}
                        </template>
                    </el-table-column>
                    <el-table-column prop="type" label="类型" width="100">
                        <template #default="{ row }">
                            <el-tag :type="row.type === 'yearly' ? 'primary' : 'success'">
                                {{ row.type === 'yearly' ? '年度' : '月度' }}
                            </el-tag>
                        </template>
                    </el-table-column>
                    <el-table-column prop="totalBudget" label="总预算" width="150">
                        <template #default="{ row }">
                            {{ Utils.formatMoney(calculateTotal(row, 'budget')) }}
                        </template>
                    </el-table-column>
                    <el-table-column prop="totalUsed" label="已使用" width="150">
                        <template #default="{ row }">
                            {{ Utils.formatMoney(calculateTotal(row, 'used')) }}
                        </template>
                    </el-table-column>
                    <el-table-column prop="totalRemaining" label="剩余" width="150">
                        <template #default="{ row }">
                            <span :class="calculateTotalRemaining(row) < 0 ? 'amount-negative' : 'amount-positive'">
                                {{ Utils.formatMoney(calculateTotalRemaining(row)) }}
                            </span>
                        </template>
                    </el-table-column>
                    <el-table-column prop="status" label="状态" width="100">
                        <template #default="{ row }">
                            <el-tag :type="row.status === 'active' ? 'success' : 'info'">
                                {{ row.status === 'active' ? '生效中' : '已归档' }}
                            </el-tag>
                        </template>
                    </el-table-column>
                    <el-table-column prop="updatedAt" label="更新时间" width="180">
                        <template #default="{ row }">
                            {{ Utils.formatDateTime(row.updatedAt) }}
                        </template>
                    </el-table-column>
                    <el-table-column label="操作" fixed="right" width="100">
                        <template #default="{ row }">
                            <el-button type="primary" link @click="viewDetail(row)">查看详情</el-button>
                        </template>
                    </el-table-column>
                </el-table>

                <div class="pagination-container">
                    <el-pagination
                        v-model:current-page="currentPage"
                        v-model:page-size="pageSize"
                        :page-sizes="[10, 20, 50, 100]"
                        :total="total"
                        layout="total, sizes, prev, pager, next, jumper"
                        @size-change="loadData"
                        @current-change="loadData"
                    />
                </div>
            </el-card>

            <el-dialog v-model="detailVisible" title="预算档案详情" width="800px">
                <el-descriptions :column="2" border>
                    <el-descriptions-item label="年度">{{ currentDetail.year }}</el-descriptions-item>
                    <el-descriptions-item label="类型">
                        <el-tag :type="currentDetail.type === 'yearly' ? 'primary' : 'success'">
                            {{ currentDetail.type === 'yearly' ? '年度' : '月度' }}
                        </el-tag>
                    </el-descriptions-item>
                    <el-descriptions-item label="月份" v-if="currentDetail.type === 'monthly'">
                        {{ currentDetail.month }}月
                    </el-descriptions-item>
                    <el-descriptions-item label="状态">
                        <el-tag :type="currentDetail.status === 'active' ? 'success' : 'info'">
                            {{ currentDetail.status === 'active' ? '生效中' : '已归档' }}
                        </el-tag>
                    </el-descriptions-item>
                    <el-descriptions-item label="说明" :span="2">
                        {{ currentDetail.description || '暂无说明' }}
                    </el-descriptions-item>
                </el-descriptions>

                <el-divider content-position="left">预算明细</el-divider>
                <el-table :data="currentDetail.items" style="width: 100%">
                    <el-table-column prop="departmentId" label="部门" width="120">
                        <template #default="{ row }">
                            {{ Utils.getDepartmentName(row.departmentId) }}
                        </template>
                    </el-table-column>
                    <el-table-column prop="categoryType" label="费用类别" width="100">
                        <template #default="{ row }">
                            {{ Utils.getCategoryNameByType(row.categoryType) }}
                        </template>
                    </el-table-column>
                    <el-table-column prop="budget" label="预算金额" width="120">
                        <template #default="{ row }">
                            {{ Utils.formatMoney(row.budget) }}
                        </template>
                    </el-table-column>
                    <el-table-column prop="used" label="已使用" width="120">
                        <template #default="{ row }">
                            {{ Utils.formatMoney(row.used || 0) }}
                        </template>
                    </el-table-column>
                    <el-table-column prop="remaining" label="剩余预算" width="120">
                        <template #default="{ row }">
                            <span :class="(row.remaining !== undefined ? row.remaining : (row.budget - (row.used || 0))) < 0 ? 'amount-negative' : 'amount-positive'">
                                {{ Utils.formatMoney(row.remaining !== undefined ? row.remaining : (row.budget - (row.used || 0))) }}
                            </span>
                        </template>
                    </el-table-column>
                    <el-table-column prop="progress" label="执行进度" width="150">
                        <template #default="{ row }">
                            <el-progress 
                                :percentage="calculateProgress(row)" 
                                :status="getProgressStatus(row)"
                            />
                        </template>
                    </el-table-column>
                    <el-table-column label="操作" width="100">
                        <template #default="{ row: item }">
                            <el-button type="warning" link @click="viewItemRelatedRecords(item, currentDetail)">
                                关联记录
                            </el-button>
                        </template>
                    </el-table-column>
                </el-table>

                <el-divider content-position="left">预算汇总</el-divider>
                <el-row :gutter="20">
                    <el-col :span="6">
                        <el-statistic title="总预算" :value="calculateTotal(currentDetail, 'budget')" :formatter="formatMoney" />
                    </el-col>
                    <el-col :span="6">
                        <el-statistic title="已使用" :value="calculateTotal(currentDetail, 'used')" :formatter="formatMoney" />
                    </el-col>
                    <el-col :span="6">
                        <el-statistic title="剩余预算" :value="calculateTotalRemaining(currentDetail)" :formatter="formatMoney" :value-style="{ color: calculateTotalRemaining(currentDetail) < 0 ? '#f56c6c' : '#67c23a' }" />
                    </el-col>
                    <el-col :span="6">
                        <el-statistic title="执行率" :value="calculateOverallProgress(currentDetail)" suffix="%" :value-style="{ color: calculateOverallProgress(currentDetail) > 90 ? '#f56c6c' : calculateOverallProgress(currentDetail) > 70 ? '#e6a23c' : '#409eff' }" />
                    </el-col>
                </el-row>
            </el-dialog>

            <el-dialog v-model="relatedVisible" :title="relatedDialogTitle" width="800px">
                <el-alert
                    v-if="currentRelatedItem"
                    :title="'部门: ' + Utils.getDepartmentName(currentRelatedItem.departmentId) + ' | 费用类别: ' + Utils.getCategoryNameByType(currentRelatedItem.categoryType)"
                    type="info"
                    :closable="false"
                    show-icon
                    style="margin-bottom: 15px;"
                >
                </el-alert>
                <el-tabs v-model="activeTab">
                    <el-tab-pane label="相关报销" name="expense">
                        <el-table :data="relatedExpenses" style="width: 100%">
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
                            <el-table-column prop="departmentId" label="部门" width="120">
                                <template #default="{ row }">
                                    {{ Utils.getDepartmentName(row.departmentId) }}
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
                    </el-tab-pane>
                    <el-tab-pane label="预算调整" name="adjustment">
                        <el-table :data="relatedAdjustments" style="width: 100%">
                            <el-table-column prop="createdAt" label="日期" width="180">
                                <template #default="{ row }">
                                    {{ Utils.formatDateTime(row.createdAt) }}
                                </template>
                            </el-table-column>
                            <el-table-column prop="type" label="调整类型" width="120">
                                <template #default="{ row }">
                                    <el-tag :type="Utils.getAdjustmentTypeBadge(row.type).type">
                                        {{ Utils.getAdjustmentTypeBadge(row.type).text }}
                                    </el-tag>
                                </template>
                            </el-table-column>
                            <el-table-column prop="amount" label="金额" width="120">
                                <template #default="{ row }">
                                    <span :class="row.type === 'decrease' ? 'amount-negative' : 'amount-positive'">
                                        {{ row.type === 'decrease' ? '-' : '+' }}{{ Utils.formatMoney(row.amount) }}
                                    </span>
                                </template>
                            </el-table-column>
                            <el-table-column prop="reason" label="原因" show-overflow-tooltip />
                            <el-table-column prop="status" label="状态">
                                <template #default="{ row }">
                                    <el-tag :type="Utils.getStatusBadge(row.status).type">
                                        {{ Utils.getStatusBadge(row.status).text }}
                                    </el-tag>
                                </template>
                            </el-table-column>
                        </el-table>
                    </el-tab-pane>
                </el-tabs>
            </el-dialog>
        </div>
    `,
    setup() {
        const loading = ref(false);
        const dialogVisible = ref(false);
        const detailVisible = ref(false);
        const relatedVisible = ref(false);
        
        const currentPage = ref(1);
        const pageSize = ref(10);
        const total = ref(0);
        const tableData = ref([]);
        const currentDetail = ref({});
        const activeTab = ref('expense');
        const relatedExpenses = ref([]);
        const relatedAdjustments = ref([]);
        const currentRelatedItem = ref(null);
        
        const searchForm = reactive({
            year: Utils.getCurrentYear(),
            type: null,
            departmentId: null
        });

        const departments = ref([]);
        const categories = ref([]);

        const availableYears = computed(() => {
            const current = Utils.getCurrentYear();
            const years = [];
            for (let i = current - 5; i <= current + 5; i++) {
                years.push(i);
            }
            return years;
        });

        const loadDepartments = () => {
            departments.value = Storage.get(Storage.KEYS.DEPARTMENTS);
        };

        const loadCategories = () => {
            categories.value = Storage.get(Storage.KEYS.CATEGORIES);
        };

        const relatedDialogTitle = computed(() => {
            if (currentRelatedItem.value) {
                return '关联记录 - ' + Utils.getDepartmentName(currentRelatedItem.value.departmentId) + ' - ' + Utils.getCategoryNameByType(currentRelatedItem.value.categoryType);
            }
            return '关联记录';
        });

        const loadData = () => {
            loading.value = true;
            setTimeout(() => {
                let data = Storage.get(Storage.KEYS.BUDGET_ARCHIVES);
                
                if (searchForm.year) {
                    data = data.filter(d => d.year === searchForm.year);
                }
                if (searchForm.type) {
                    data = data.filter(d => d.type === searchForm.type);
                }
                if (searchForm.departmentId) {
                    data = data.filter(d => 
                        d.items?.some(item => item.departmentId === searchForm.departmentId)
                    );
                }

                data = data.sort((a, b) => {
                    if (a.year !== b.year) return b.year - a.year;
                    return (b.month || 0) - (a.month || 0);
                });
                
                total.value = data.length;
                const start = (currentPage.value - 1) * pageSize.value;
                tableData.value = data.slice(start, start + pageSize.value);
                loading.value = false;
            }, 300);
        };

        const resetSearch = () => {
            searchForm.year = Utils.getCurrentYear();
            searchForm.type = null;
            searchForm.departmentId = null;
            currentPage.value = 1;
            loadData();
        };

        const calculateTotal = (row, field) => {
            if (!row.items) return 0;
            return row.items.reduce((sum, item) => sum + (item[field] || 0), 0);
        };

        const calculateTotalRemaining = (row) => {
            if (!row.items) return 0;
            return row.items.reduce((sum, item) => {
                const remaining = item.remaining !== undefined ? item.remaining : (item.budget - (item.used || 0));
                return sum + remaining;
            }, 0);
        };

        const calculateProgress = (item) => {
            const budget = parseFloat(item.budget) || 0;
            if (budget <= 0) return 0;
            const used = parseFloat(item.used) || 0;
            const progress = (used / budget) * 100;
            return Math.min(Math.round(progress), 100);
        };

        const getProgressStatus = (item) => {
            const progress = calculateProgress(item);
            if (progress > 90) return 'exception';
            if (progress > 70) return 'warning';
            return undefined;
        };

        const calculateOverallProgress = (row) => {
            const totalBudget = calculateTotal(row, 'budget');
            const totalUsed = calculateTotal(row, 'used');
            if (totalBudget === 0) return 0;
            return Math.min(Math.round((totalUsed / totalBudget) * 100), 100);
        };

        const formatMoney = (value) => {
            return Utils.formatMoney(value);
        };

        const viewDetail = (row) => {
            currentDetail.value = row;
            detailVisible.value = true;
        };

        const viewItemRelatedRecords = (item, archive) => {
            currentRelatedItem.value = {
                ...item,
                archiveYear: archive.year,
                archiveMonth: archive.month
            };

            const expenses = Storage.get(Storage.KEYS.EXPENSES);
            relatedExpenses.value = expenses.filter(e => {
                const date = new Date(e.date);
                const yearMatch = date.getFullYear() === archive.year;
                const monthMatch = archive.month ? date.getMonth() + 1 === archive.month : true;
                const deptMatch = e.departmentId === item.departmentId;
                const catMatch = e.categoryType === item.categoryType;
                const statusMatch = e.status === 'approved' || e.status === 'completed';
                return yearMatch && monthMatch && deptMatch && catMatch && statusMatch;
            }).sort((a, b) => new Date(b.date) - new Date(a.date));

            const adjustments = Storage.get(Storage.KEYS.BUDGET_ADJUSTMENTS);
            relatedAdjustments.value = adjustments.filter(a => {
                const yearMatch = a.year === archive.year;
                const statusMatch = a.status === 'approved';
                const catMatch = a.categoryType === item.categoryType;
                const deptMatch = a.departmentId === item.departmentId || 
                                  a.fromDepartmentId === item.departmentId;
                return yearMatch && statusMatch && catMatch && deptMatch;
            }).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

            activeTab.value = 'expense';
            relatedVisible.value = true;
        };

        const viewRelatedRecords = (row) => {
            currentRelatedItem.value = null;

            const expenses = Storage.get(Storage.KEYS.EXPENSES);
            relatedExpenses.value = expenses.filter(e => {
                const date = new Date(e.date);
                const yearMatch = date.getFullYear() === row.year;
                const monthMatch = row.month ? date.getMonth() + 1 === row.month : true;
                const statusMatch = e.status === 'approved' || e.status === 'completed';
                return yearMatch && monthMatch && statusMatch;
            }).sort((a, b) => new Date(b.date) - new Date(a.date));

            const adjustments = Storage.get(Storage.KEYS.BUDGET_ADJUSTMENTS);
            relatedAdjustments.value = adjustments.filter(a => {
                return a.year === row.year && a.status === 'approved';
            }).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

            activeTab.value = 'expense';
            relatedVisible.value = true;
        };

        const exportData = () => {
            const archives = Storage.get(Storage.KEYS.BUDGET_ARCHIVES);
            if (archives.length === 0) {
                ElementPlus.ElMessage.warning('没有数据可导出');
                return;
            }

            const exportData = archives.map(archive => ({
                '年度': archive.year,
                '月份': archive.month ? archive.month + '月' : '全年',
                '类型': archive.type === 'yearly' ? '年度' : '月度',
                '状态': archive.status === 'active' ? '生效中' : '已归档',
                '总预算': calculateTotal(archive, 'budget'),
                '已使用': calculateTotal(archive, 'used'),
                '剩余预算': calculateTotalRemaining(archive),
                '说明': archive.description || '',
                '更新时间': Utils.formatDateTime(archive.updatedAt)
            }));

            ExcelUtils.exportToXLSX(exportData, `预算档案_${new Date().toISOString().split('T')[0]}.xlsx`, '预算档案');
            ElementPlus.ElMessage.success('导出成功');
        };

        const exportDetailData = () => {
            const archives = Storage.get(Storage.KEYS.BUDGET_ARCHIVES);
            if (archives.length === 0) {
                ElementPlus.ElMessage.warning('没有数据可导出');
                return;
            }

            const detailData = [];
            archives.forEach(archive => {
                archive.items?.forEach(item => {
                    detailData.push({
                        '年度': archive.year,
                        '月份': archive.month ? archive.month + '月' : '全年',
                        '类型': archive.type === 'yearly' ? '年度' : '月度',
                        '部门': Utils.getDepartmentName(item.departmentId),
                        '费用类别': Utils.getCategoryNameByType(item.categoryType),
                        '预算金额': item.budget,
                        '已使用': item.used || 0,
                        '剩余预算': item.remaining !== undefined ? item.remaining : (item.budget - (item.used || 0)),
                        '执行率': item.budget > 0 ? Math.min(Math.round(((item.used || 0) / item.budget) * 100), 100) + '%' : '0%'
                    });
                });
            });

            ExcelUtils.exportToXLSX(detailData, `预算档案明细_${new Date().toISOString().split('T')[0]}.xlsx`, '预算明细');
            ElementPlus.ElMessage.success('导出成功');
        };

        onMounted(() => {
            loadDepartments();
            loadCategories();
            loadData();
        });

        return {
            loading,
            dialogVisible,
            detailVisible,
            relatedVisible,
            currentPage,
            pageSize,
            total,
            tableData,
            currentDetail,
            activeTab,
            relatedExpenses,
            relatedAdjustments,
            currentRelatedItem,
            relatedDialogTitle,
            searchForm,
            departments,
            categories,
            availableYears,
            loadData,
            resetSearch,
            calculateTotal,
            calculateTotalRemaining,
            calculateProgress,
            getProgressStatus,
            calculateOverallProgress,
            formatMoney,
            viewDetail,
            viewRelatedRecords,
            viewItemRelatedRecords,
            exportData,
            exportDetailData,
            Utils
        };
    }
};

app.component('BudgetArchive', BudgetArchive);
