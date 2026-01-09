<template>
  <div class="interest-class-manage">
    <!-- 页面头部：标题 + 操作按钮 -->
    <div class="page-header">
      <h1 class="page-title">兴趣班管理</h1>
      <el-button
        type="primary"
        icon="el-icon-plus"
        @click="handleAdd"
        class="add-btn"
      >
        新增兴趣班
      </el-button>
    </div>

    <!-- 表格列表区域 -->
    <el-card class="table-card" shadow="hover">
      <!-- 表格 -->
      <el-table
        v-loading="loading"
        :data="classList"
        border
        stripe
        highlight-current-row
        style="width: 100%"
      >
<!--        <el-table-column prop="id" label="ID" width="80" align="center" />-->
        <el-table-column prop="className" label="兴趣班名称" min-width="150" />
        <el-table-column prop="totalHours" label="总课时" width="100" align="center" />
        <el-table-column prop="remainingHours" label="剩余课时" width="100" align="center">
          <template #default="scope">
            <el-tag
              :type="scope.row.remainingHours <= 0 ? 'danger' : 'success'"
              size="small"
            >
              {{ scope.row.remainingHours }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="创建时间" width="200" align="center">
          <template #default="scope">
            {{ formatDate(scope.row.createTime) }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="200" align="center">
          <template #default="scope">
            <el-button
              type="primary"
              size="small"
              icon="el-icon-edit"
              @click="handleEdit(scope.row)"
            >
              编辑
            </el-button>
            <el-button
              type="danger"
              size="small"
              icon="el-icon-delete"
              @click="handleDelete(scope.row)"
              :disabled="scope.row.remainingHours > 0"
            >
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页（可选，根据实际需求添加） -->
      <el-pagination
        v-if="total > 0"
        class="pagination"
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
        :current-page="pageNum"
        :page-sizes="[10, 20, 50]"
        :page-size="pageSize"
        layout="total, sizes, prev, pager, next, jumper"
        :total="total"
        align="right"
      />
    </el-card>

    <!-- 新增/编辑弹窗 -->
    <el-dialog
      v-model="dialogVisible"
      :title="dialogType === 'add' ? '新增兴趣班' : '编辑兴趣班'"
      width="500px"
      destroy-on-close
    >
      <el-form
        ref="classFormRef"
        :model="classForm"
        :rules="formRules"
        label-width="100px"
        class="class-form"
      >
        <el-form-item label="兴趣班名称*" prop="className">
          <el-input
            v-model="classForm.className"
            placeholder="请输入兴趣班名称（如：钢琴、舞蹈）"
            maxlength="50"
            show-word-limit
          />
        </el-form-item>
        <el-form-item label="总课时*" prop="totalHours">
          <el-input
            v-model="classForm.totalHours"
            type="number"
            min="1"
            placeholder="请输入总课时数"
            suffix="课时"
          />
        </el-form-item>
        <el-form-item label="剩余课时*" prop="remainingHours">
          <el-input
            v-model="classForm.remainingHours"
            type="number"
            min="0"
            placeholder="请输入剩余课时数"
            suffix="课时"
          />
        </el-form-item>
      </el-form>

      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button
          type="primary"
          @click="handleSubmit"
          :loading="submitting"
        >
          {{ dialogType === 'add' ? '新增' : '保存' }}
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, computed } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import axios from 'axios';
import dayjs from 'dayjs'; // 需安装：npm install dayjs

// 状态管理
const loading = ref(false); // 列表加载状态
const submitting = ref(false); // 提交加载状态
const dialogVisible = ref(false); // 弹窗显隐
const dialogType = ref('add'); // 弹窗类型：add/edit
const showTenantId = ref(true); // 是否显示租户ID（可根据业务调整）

// 分页参数
const pageNum = ref(1);
const pageSize = ref(10);
const total = ref(0);

// 兴趣班列表
const classList = ref([]);

// 表单Ref
const classFormRef = ref(null);

// 表单数据（对应plan_interest_class表字段）
const classForm = reactive({
  id: '', // 编辑时用
  className: '',
  totalHours: '',
  remainingHours: ''
});

// 表单验证规则
const formRules = reactive({
  className: [
    { required: true, message: '请输入兴趣班名称', trigger: 'blur' },
    { max: 50, message: '兴趣班名称不能超过50个字符', trigger: 'blur' }
  ],
  totalHours: [
    { required: true, message: '请输入总课时数', trigger: 'blur' },
    { type: 'number', message: '总课时数必须为数字', trigger: 'blur' },
    { validator: (rule, val, cb) => {
        if (val <= 0) cb(new Error('总课时数必须大于0'));
        else cb();
      }, trigger: 'blur' }
  ],
  remainingHours: [
    { required: true, message: '请输入剩余课时数', trigger: 'blur' },
    { type: 'number', message: '剩余课时数必须为数字', trigger: 'blur' },
    { validator: (rule, val, cb) => {
        if (val < 0) cb(new Error('剩余课时数不能小于0'));
        else if (val > classForm.totalHours) cb(new Error('剩余课时数不能大于总课时数'));
        else cb();
      }, trigger: 'blur' }
  ]
});

// 格式化日期
const formatDate = (date) => {
  return date ? dayjs(date).format('YYYY-MM-DD HH:mm:ss') : '-';
};

// 加载兴趣班列表
const loadClassList = async () => {
  try {
    loading.value = true;
    // 模拟请求后端接口，参数包含分页、软删除（只查未删除的）、租户ID
    const res = await axios.get('/api/interest-classes', {
      params: {
        pageNum: pageNum.value,
        pageSize: pageSize.value,
        deleted: false,
        tenantId: classForm.tenantId
      }
    });
    classList.value = res.data.records || [];
    total.value = res.data.total || 0;
  } catch (err) {
    ElMessage.error('加载兴趣班列表失败：' + (err.response?.data?.message || err.message));
  } finally {
    loading.value = false;
  }
};

// 新增按钮点击事件
const handleAdd = () => {
  // 重置表单
  resetForm();
  dialogType.value = 'add';
  dialogVisible.value = true;
  // 填充默认值（如当前用户ID、租户ID）
  classForm.userId = localStorage.getItem('userId') || 1; // 示例：从本地存储取用户ID
  classForm.creator = localStorage.getItem('username') || 'admin'; // 示例：创建者
  classForm.tenantId = 0; // 默认租户ID
};

// 编辑按钮点击事件
const handleEdit = (row) => {
  // 重置表单
  resetForm();
  dialogType.value = 'edit';
  dialogVisible.value = true;
  // 回显数据
  classForm.id = row.id;
  classForm.className = row.className;
  classForm.totalHours = row.totalHours;
  classForm.remainingHours = row.remainingHours;
  classForm.userId = row.userId;
  classForm.tenantId = row.tenantId;
  classForm.updater = localStorage.getItem('username') || 'admin'; // 编辑者
};

// 删除按钮点击事件
const handleDelete = async (row) => {
  try {
    await ElMessageBox.confirm(
      '确定要删除该兴趣班吗？删除后将无法恢复！',
      '删除确认',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    );
    // 软删除：调用后端接口更新deleted字段为1
    await axios.put(`/api/interest-classes/${row.id}/delete`);
    ElMessage.success('删除成功！');
    // 重新加载列表
    loadClassList();
  } catch (err) {
    if (err !== 'cancel') { // 排除取消操作
      ElMessage.error('删除失败：' + (err.response?.data?.message || err.message));
    }
  }
};

// 表单提交（新增/编辑）
const handleSubmit = async () => {
  try {
    // 表单验证
    await classFormRef.value.validate();
    submitting.value = true;

    if (dialogType.value === 'add') {
      // 新增接口
      await axios.post('/api/interest-classes', classForm);
      ElMessage.success('新增兴趣班成功！');
    } else {
      // 编辑接口
      await axios.put(`/api/interest-classes/${classForm.id}`, classForm);
      ElMessage.success('修改兴趣班成功！');
    }

    // 关闭弹窗 + 重新加载列表
    dialogVisible.value = false;
    loadClassList();
  } catch (err) {
    if (err !== 'cancel') {
      ElMessage.error((dialogType.value === 'add' ? '新增' : '修改') + '失败：' + (err.response?.data?.message || err.message));
    }
  } finally {
    submitting.value = false;
  }
};

// 重置表单
const resetForm = () => {
  if (classFormRef.value) {
    classFormRef.value.resetFields();
  }
  // 重置表单数据
  classForm.id = '';
  classForm.className = '';
  classForm.totalHours = '';
  classForm.remainingHours = '';
  classForm.creator = '';
  classForm.updater = '';
};

// 分页事件
const handleSizeChange = (val) => {
  pageSize.value = val;
  loadClassList();
};

const handleCurrentChange = (val) => {
  pageNum.value = val;
  loadClassList();
};

// 页面初始化加载列表
onMounted(() => {
  loadClassList();
});
</script>

<style scoped lang="scss">
.interest-class-manage {
  min-height: 100vh;
  padding: 20px;
  background-color: #f5f7fa;

  // 页面头部
  .page-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 20px;

    .page-title {
      margin: 0;
      font-size: 18px;
      font-weight: 600;
      color: #303133;
    }

    .add-btn {
      padding: 8px 20px;
      border-radius: 6px;
    }
  }

  // 表格卡片
  .table-card {
    border-radius: 8px;
    box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.08);
    border: none;

    .pagination {
      margin-top: 20px;
    }
  }

  // 表单样式
  .class-form {
    padding: 10px 0;

    .el-form-item {
      margin-bottom: 20px;
    }
  }
}

// 响应式适配
@media (max-width: 768px) {
  .interest-class-manage {
    padding: 10px;

    .el-table {
      --el-table-header-text-color: #303133;
      --el-table-row-hover-bg-color: #f8f9fa;

      .el-table-column--selection,
      .el-table-column--expand {
        display: none;
      }
    }

    .page-header {
      flex-direction: column;
      align-items: flex-start;
      gap: 10px;

      .add-btn {
        align-self: flex-end;
      }
    }
  }
}
</style>
