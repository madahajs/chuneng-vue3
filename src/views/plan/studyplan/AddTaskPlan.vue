<template>
  <!-- 页面整体布局 -->
  <el-container class="task-plan-page">
    <!-- 页面头部：标题+返回按钮 -->
    <el-header class="page-header">
      <div class="header-content">
        <el-button
          icon="el-icon-arrow-left"
          type="text"
          @click="goBack"
          class="back-btn"
        >
          返回
        </el-button>
        <h1 class="page-title">新增任务计划</h1>
      </div>
    </el-header>

    <!-- 页面主体：表单区域 -->
    <el-main class="page-main">
      <el-card class="form-card" shadow="hover">
        <!-- 表单主体 -->
        <el-form
          ref="planFormRef"
          :model="planForm"
          :rules="formRules"
          label-width="120px"
          class="task-plan-form"
          :disabled="loading"
        >
          <!-- 基础信息区域 -->
          <div class="form-section">
            <h3 class="section-title">基础信息</h3>
            <el-divider /> <!-- 修复：自闭合写法 -->
            <el-row :gutter="20" class="form-row">
              <el-col :span="12">
                <el-form-item label="任务分类*" prop="categoryId">
                  <el-select
                    v-model="planForm.categoryId"
                    placeholder="请选择任务分类"
                    class="form-select"
                    filterable
                  >
                    <el-option
                      v-for="item in subjectCategoryApiData"
                      :key="item.id"
                      :label="item.name"
                      :value="item.id"
                    />
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="计划名称*" prop="planName">
                  <el-input
                    v-model="planForm.planName"
                    placeholder="例如：周一钢琴练习、每日数学刷题"
                    maxlength="100"
                    show-word-limit
                    class="form-input"
                  />
                </el-form-item>
              </el-col>
            </el-row>

            <el-form-item label="任务说明" prop="taskDesc">
              <el-input
                v-model="planForm.taskDesc"
                type="textarea"
                placeholder="请输入任务具体说明（如练习内容、目标等）"
                maxlength="500"
                show-word-limit
                :rows="3"
                class="form-textarea"
              />
            </el-form-item>
          </div>

          <!-- 时间配置区域 -->
          <div class="form-section">
            <h3 class="section-title">时间配置</h3>
            <el-divider /> <!-- 修复：自闭合写法 -->
            <el-row :gutter="20" class="form-row">
              <el-col :span="12">
                <el-form-item label="计划日期*" prop="dateRange">
                  <el-date-picker
                    v-model="planForm.dateRange"
                    type="daterange"
                    range-separator="至"
                    start-placeholder="开始日期"
                    end-placeholder="结束日期"
                    value-format="YYYY-MM-DD"
                    class="form-datepicker"
                  />
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="计划用时（分钟）">
                  <el-input
                    v-model="planForm.planDuration"
                    placeholder="例如：60（分钟）"
                    type="number"
                    min="1"
                    class="form-input"
                  />
                </el-form-item>
              </el-col>
            </el-row>

            <el-row :gutter="20" class="form-row">
              <el-col :span="12">
                <el-form-item label="计划开始时刻">
                  <el-time-picker
                    v-model="planForm.startTime"
                    placeholder="选择开始时间"
                    value-format="HH:mm"
                    class="form-timepicker"
                  />
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="计划结束时刻">
                  <el-time-picker
                    v-model="planForm.endTime"
                    placeholder="选择结束时间"
                    value-format="HH:mm"
                    class="form-timepicker"
                  />
                </el-form-item>
              </el-col>
            </el-row>
          </div>

          <!-- 重复规则区域 -->
          <div class="form-section">
            <h3 class="section-title">重复规则</h3>
            <el-divider /> <!-- 修复：自闭合写法 -->
            <el-form-item label="重复类型*" prop="repeatType">
              <el-select
                v-model="planForm.repeatType"
                placeholder="请选择重复类型"
                class="form-select"
                @change="handleRepeatTypeChange"
              >
                <el-option label="仅当天" value="only_today" />
                <el-option label="每天" value="daily" />
                <el-option label="每周(自定义)" value="weekly_custom" />
                <el-option label="艾宾浩斯记忆" value="ebbinghaus" />
              </el-select>
            </el-form-item>

            <!-- 每周自定义配置 -->
            <el-form-item
              v-if="planForm.repeatType === 'weekly_custom'"
              label="重复日期*"
              class="weekly-config"
            >
              <el-checkbox-group v-model="planForm.repeatConfig.weekDays">
                <el-checkbox label="1" border>周一</el-checkbox>
                <el-checkbox label="2" border>周二</el-checkbox>
                <el-checkbox label="3" border>周三</el-checkbox>
                <el-checkbox label="4" border>周四</el-checkbox>
                <el-checkbox label="5" border>周五</el-checkbox>
                <el-checkbox label="6" border>周六</el-checkbox>
                <el-checkbox label="7" border>周日</el-checkbox>
              </el-checkbox-group>
            </el-form-item>

            <!-- 艾宾浩斯周期 -->
            <el-form-item
              v-if="planForm.repeatType === 'ebbinghaus'"
              label="记忆周期*"
              prop="ebbinghausCycle"
            >
              <el-radio-group v-model="planForm.ebbinghausCycle">
                <el-radio label="standard" border>标准(1,2,4,7,15,30)</el-radio>
                <el-radio label="mild" border>温和(1,3,7,14,30)</el-radio>
                <el-radio label="exam" border>考前(1,2,3,5,7,10,15)</el-radio>
                <el-radio label="strengthen" border>强化(1,2,4,7,15,30,60)</el-radio>
              </el-radio-group>
            </el-form-item>
          </div>

          <!-- 兴趣班配置区域 -->
          <div class="form-section">
            <h3 class="section-title">兴趣班配置</h3>
            <el-divider /> <!-- 修复：自闭合写法 -->
            <el-form-item label="是否兴趣班任务">
              <el-switch
                v-model="planForm.isInterestClass"
                @change="handleInterestClassChange"
                active-text="是"
                inactive-text="否"
                class="interest-switch"
              />

              <el-button @click="addInterestClass">添加兴趣班</el-button>
            </el-form-item>

            <el-row :gutter="20" v-if="planForm.isInterestClass" class="form-row">
              <el-col :span="12">
                <el-form-item label="选择兴趣班*" prop="classId">
                  <el-select
                    v-model="planForm.classId"
                    placeholder="请选择兴趣班"
                    class="form-select"
                    filterable
                  >
                    <el-option
                      v-for="item in interestClassList"
                      :key="item.classId"
                      :label="`${item.className}（剩余${item.remainingHours}课时）`"
                      :value="item.classId"
                      :disabled="item.remainingHours <= 0"
                    />
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="扣除课时数*" prop="deductHours">
                  <el-input
                    v-model="planForm.deductHours"
                    type="number"
                    min="0.5"
                    step="0.5"
                    placeholder="例如：1.5（课时）"
                    class="form-input"
                    prefix="课时"
                  />
                </el-form-item>
              </el-col>
            </el-row>
          </div>

          <!-- 附加选项区域 -->
          <div class="form-section">
            <h3 class="section-title">附加选项</h3>
            <el-divider /> <!-- 修复：自闭合写法 -->
            <el-row :gutter="30" class="form-row">
              <el-col :span="12">
                <el-form-item label="开启积分奖惩">
                  <el-switch
                    v-model="planForm.isPointReward"
                    active-text="开启"
                    inactive-text="关闭"
                  />
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="结束后自动总结">
                  <el-switch
                    v-model="planForm.isSummary"
                    active-text="开启"
                    inactive-text="关闭"
                  />
                </el-form-item>
              </el-col>
            </el-row>
          </div>

          <!-- 提交按钮组 -->
          <div class="form-submit-group">
            <el-button
              type="default"
              @click="goBack"
              class="submit-btn cancel-btn"
            >
              取消
            </el-button>
            <el-button
              type="primary"
              @click="submitForm"
              class="submit-btn save-btn"
              :loading="submitting"
            >
              <i class="el-icon-check"></i> 保存计划 <!-- 修复：取消自闭合 -->
            </el-button>
          </div>
        </el-form>
      </el-card>
    </el-main>
  </el-container>
</template>

<script setup>
import { ref, reactive, onMounted, watch } from 'vue';
import { useRouter } from 'vue-router';
import { ElMessage, ElMessageBox } from 'element-plus';
import axios from 'axios';
import {getSubjectCategoryList} from "@/api/plan/subjectcategory";
const { push, replace } = useRouter()


// 路由实例
const router = useRouter();

// 加载状态
const loading = ref(false);
const submitting = ref(false);

// 表单Ref
const planFormRef = ref(null);

// 任务分类/兴趣班列表
const categoryList = ref([]);
const interestClassList = ref([]);

// 表单数据
const planForm = reactive({
  categoryId: '',
  planName: '',
  taskDesc: '',
  dateRange: [], // [开始日期, 结束日期]
  startTime: '',
  endTime: '',
  planDuration: '',
  repeatType: '',
  repeatConfig: { weekDays: [] }, // 每周自定义的周几
  ebbinghausCycle: '',
  isInterestClass: false,
  classId: '',
  deductHours: 0,
  isPointReward: false,
  isSummary: false
});

// 表单验证规则
const formRules = reactive({
  categoryId: [{ required: true, message: '请选择任务分类', trigger: 'change' }],
  planName: [{ required: true, message: '请输入计划名称', trigger: 'blur' }],
  dateRange: [{ required: true, message: '请选择计划日期', trigger: 'change' }],
  repeatType: [{ required: true, message: '请选择重复类型', trigger: 'change' }],
  ebbinghausCycle: [
    {
      required: () => planForm.repeatType === 'ebbinghaus',
      message: '请选择记忆周期',
      trigger: 'change'
    }
  ],
  classId: [
    {
      required: () => planForm.isInterestClass,
      message: '请选择兴趣班',
      trigger: 'change'
    }
  ],
  deductHours: [
    {
      required: () => planForm.isInterestClass,
      message: '请输入扣除课时数',
      trigger: 'blur'
    },
    {
      validator: (rule, val, cb) => {
        if (planForm.isInterestClass && val <= 0) cb(new Error('扣除课时数必须大于0'));
        cb();
      },
      trigger: 'blur'
    }
  ]
});

// 重复类型变化处理
const handleRepeatTypeChange = () => {
  if (planForm.repeatType !== 'weekly_custom') planForm.repeatConfig.weekDays = [];
  if (planForm.repeatType !== 'ebbinghaus') planForm.ebbinghausCycle = '';
};

// 兴趣班开关变化处理
const handleInterestClassChange = () => {
  if (!planForm.isInterestClass) {
    planForm.classId = '';
    planForm.deductHours = 0;
  }
};

// 获取任务分类
const getCategories = async () => {
  try {
    loading.value = true;
    const res = await axios.get('/api/categories');
    categoryList.value = res.data;
  } catch (err) {
    ElMessage.error('获取分类失败，请稍后重试');
  } finally {
    loading.value = false;
  }
};

// 获取兴趣班
const getInterestClasses = async () => {
  try {
    loading.value = true;
    const res = await axios.get('/api/interest-classes');
    interestClassList.value = res.data;
  } catch (err) {
    ElMessage.error('获取兴趣班失败，请稍后重试');
  } finally {
    loading.value = false;
  }
};

// 提交表单
const submitForm = async () => {
  try {
    await planFormRef.value.validate();
    submitting.value = true;

    // 整理提交数据
    const submitData = {
      planName: planForm.planName,
      categoryId: planForm.categoryId,
      taskDesc: planForm.taskDesc,
      startDate: planForm.dateRange[0],
      endDate: planForm.dateRange[1],
      startTime: planForm.startTime,
      endTime: planForm.endTime,
      planDuration: planForm.planDuration,
      repeatType: planForm.repeatType,
      repeatConfig: planForm.repeatType === 'weekly_custom' ? planForm.repeatConfig : null,
      ebbinghausCycle: planForm.repeatType === 'ebbinghaus' ? planForm.ebbinghausCycle : null,
      isInterestClass: planForm.isInterestClass,
      classId: planForm.isInterestClass ? planForm.classId : null,
      deductHours: planForm.isInterestClass ? planForm.deductHours : null,
      isPointReward: planForm.isPointReward,
      isSummary: planForm.isSummary
    };

    // 调用后端接口
    await axios.post('/api/task-plans', submitData);
    ElMessage.success('计划添加成功！');

    // 提交成功后返回列表页
    router.push('/');
  } catch (err) {
    ElMessage.error(err.response?.data?.message || '添加失败，请重试');
  } finally {
    submitting.value = false;
  }
};

// 返回上一页
const goBack = () => {
  router.back();
};

// 初始化科目数据
const subjectCategoryApiData = ref([]);
// 页面加载时请求接口
const fetchSubjectData = async () => {
  try {
    subjectCategoryApiData.value = await getSubjectCategoryList()
  } catch (err) {
    console.error('科目数据请求失败：', err);
    // 兜底数据（防止接口异常）
    subjectCategoryApiData.value = [
      { "id": 1, "name": "语文", "icon": "reading", "sortOrder": 0, "color": "#FF6B6B" }
      // ... 其他兜底科目
    ];
  }
};


const addInterestClass = () => {
  push('/plan/InterestClassManage');
};

// 初始化数据
onMounted(() => {
  fetchSubjectData();
  getInterestClasses();
});
</script>

<style scoped lang="scss">
// 页面整体样式
.task-plan-page {
  min-height: 100vh;
  background-color: #f5f7fa;

  // 页面头部
  .page-header {
    background-color: #fff;
    box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.05);
    padding: 0 20px;

    .header-content {
      display: flex;
      align-items: center;
      height: 60px;

      .back-btn {
        font-size: 16px;
        color: #606266;
        margin-right: 16px;
        &:hover {
          color: #409eff;
        }
      }

      .page-title {
        margin: 0;
        font-size: 18px;
        font-weight: 600;
        color: #303133;
      }
    }
  }

  // 页面主体
  .page-main {
    padding: 30px 20px;

    .form-card {
      max-width: 1000px;
      margin: 0 auto;
      border-radius: 8px;
      border: none;
      box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.08);
    }
  }
}

// 表单样式
.task-plan-form {
  padding: 20px;

  // 表单分区
  .form-section {
    margin-bottom: 30px;

    .section-title {
      margin: 0 0 10px 0;
      font-size: 16px;
      font-weight: 600;
      color: #409eff;
    }
  }

  // 表单行
  .form-row {
    margin-bottom: 20px;
  }

  // 表单控件通用样式
  .form-select, .form-input, .form-datepicker, .form-timepicker {
    width: 100%;
  }

  .form-textarea {
    width: 100%;
    resize: none;
  }

  // 每周配置样式
  .weekly-config {
    .el-checkbox {
      margin-right: 10px;
      margin-bottom: 10px;
    }
  }

  // 兴趣班开关
  .interest-switch {
    --el-switch-on-color: #409eff;
    --el-switch-off-color: #e6e6e6;
  }

  // 提交按钮组
  .form-submit-group {
    display: flex;
    justify-content: center;
    gap: 20px;
    margin-top: 40px;
    padding-top: 20px;
    border-top: 1px solid #e6e6e6;

    .submit-btn {
      padding: 10px 30px;
      font-size: 14px;
      border-radius: 6px;

      &.cancel-btn {
        &:hover {
          background-color: #f5f5f5;
        }
      }

      &.save-btn {
        background-color: #409eff;
        border-color: #409eff;
        &:hover {
          background-color: #66b1ff;
          border-color: #66b1ff;
        }
      }
    }
  }
}

// 响应式适配
@media (max-width: 768px) {
  .task-plan-form {
    .form-row {
      .el-col {
        &:nth-child(n) {
          span: 24;
        }
      }
    }

    .weekly-config {
      .el-checkbox {
        width: 25%;
        margin-bottom: 10px;
      }
    }
  }
}
</style>
