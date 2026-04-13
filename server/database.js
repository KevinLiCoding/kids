const fs = require('fs')
const path = require('path')

const dbPath = path.join(__dirname, 'database.json')

let data = {
  users: [],
  problems: [],
  solutions: [],
  comments: [],
  likes: []
}

function loadData() {
  try {
    if (fs.existsSync(dbPath)) {
      const fileContent = fs.readFileSync(dbPath, 'utf-8')
      data = JSON.parse(fileContent)
    }
  } catch (error) {
    console.error('加载数据失败:', error)
  }
}

function saveData() {
  try {
    fs.writeFileSync(dbPath, JSON.stringify(data, null, 2), 'utf-8')
  } catch (error) {
    console.error('保存数据失败:', error)
  }
}

function initDatabase() {
  loadData()

  if (data.problems.length === 0) {
    seedData()
  }

  if (data.users.length === 0) {
    // 创建默认管理员账号
    createUser({
      username: 'admin',
      email: 'admin@example.com',
      password: '$2a$10$EixZaYVK1fsbw1ZfbX3OXePaWxn96p36WQoeG6Lruj3vjPGga31lW', // 密码: admin123
      nickname: '管理员',
      role: 'admin'
    })

    // 创建默认测试用户
    createUser({
      username: 'test',
      email: 'test@example.com',
      password: '$2a$10$EixZaYVK1fsbw1ZfbX3OXePaWxn96p36WQoeG6Lruj3vjPGga31lW', // 密码: admin123
      nickname: '测试用户',
      role: 'user'
    })
  }
}

function seedData() {
  data.problems = [
    { id: 1, title: '计算1+2+3+...+n', description: '求1到n的连续整数和', difficulty: '简单', category: 'Python', solve_count: 156, submit_count: 200, created_at: new Date().toISOString() },
    { id: 2, title: '判断质数', description: '判断一个数是否为质数', difficulty: '简单', category: 'Python', solve_count: 142, submit_count: 180, created_at: new Date().toISOString() },
    { id: 3, title: '斐波那契数列', description: '输出斐波那契数列前n项', difficulty: '中等', category: 'Python', solve_count: 98, submit_count: 150, created_at: new Date().toISOString() },
    { id: 4, title: '快速排序算法', description: '实现快速排序算法', difficulty: '困难', category: '算法基础', solve_count: 67, submit_count: 100, created_at: new Date().toISOString() },
    { id: 5, title: 'Scratch绘画正方形', description: '使用Scratch绘制正方形', difficulty: '简单', category: 'Scratch', solve_count: 89, submit_count: 120, created_at: new Date().toISOString() },
    { id: 6, title: '二进制转换', description: '将十进制数转换为二进制', difficulty: '简单', category: 'Python', solve_count: 112, submit_count: 160, created_at: new Date().toISOString() },
    { id: 7, title: '最大公约数', description: '求两个数的最大公约数', difficulty: '中等', category: '算法基础', solve_count: 85, submit_count: 130, created_at: new Date().toISOString() },
    { id: 8, title: '杨辉三角', description: '输出杨辉三角前n行', difficulty: '中等', category: 'Python', solve_count: 76, submit_count: 110, created_at: new Date().toISOString() },
  ]

  data.solutions = [
    { id: 1, problem_id: 1, user_id: 1, title: 'Python循环求解', content: '使用for循环求解', language: 'Python', code: 'n = int(input())\nprint(n*(n+1)//2)', likes_count: 23, views_count: 156, is_accepted: 1, created_at: new Date().toISOString() },
    { id: 2, problem_id: 1, user_id: 2, title: '递归写法详解', content: '使用递归方式求解', language: 'Python', code: 'def sum_n(n):\n    return 1 if n==1 else n + sum_n(n-1)', likes_count: 18, views_count: 98, is_accepted: 1, created_at: new Date().toISOString() },
    { id: 3, problem_id: 2, user_id: 3, title: '质数判断多种方法', content: '介绍几种判断质数的方法', language: 'Python', code: 'def is_prime(n):\n    if n < 2: return False\n    for i in range(2, int(n**0.5)+1):\n        if n % i == 0: return False\n    return True', likes_count: 31, views_count: 203, is_accepted: 1, created_at: new Date().toISOString() },
  ]

  saveData()
}

function findUser(where) {
  return data.users.find(u => {
    for (const key in where) {
      if (u[key] !== where[key]) return false
    }
    return true
  })
}

function findUsers(where) {
  return data.users.filter(u => {
    for (const key in where) {
      if (u[key] !== where[key]) return false
    }
    return true
  })
}

function createUser(user) {
  const newUser = { id: data.users.length + 1, ...user, created_at: new Date().toISOString(), updated_at: new Date().toISOString() }
  data.users.push(newUser)
  saveData()
  return newUser
}

function findProblem(id) {
  return data.problems.find(p => p.id === Number(id))
}

function findProblems(where = {}) {
  let results = [...data.problems]
  
  if (where.category && where.category !== '全部') {
    results = results.filter(p => p.category === where.category)
  }
  if (where.difficulty) {
    results = results.filter(p => p.difficulty === where.difficulty)
  }
  if (where.search) {
    results = results.filter(p => p.title.toLowerCase().includes(where.search.toLowerCase()))
  }
  
  return results
}

function createProblem(problem) {
  const newProblem = { id: data.problems.length + 1, ...problem, solve_count: 0, submit_count: 0, created_at: new Date().toISOString(), updated_at: new Date().toISOString() }
  data.problems.push(newProblem)
  saveData()
  return newProblem
}

function findSolutions(where = {}) {
  let results = [...data.solutions]
  
  if (where.problemId) {
    results = results.filter(s => s.problem_id === Number(where.problemId))
  }
  if (where.userId) {
    results = results.filter(s => s.user_id === Number(where.userId))
  }
  if (where.language) {
    results = results.filter(s => s.language === where.language)
  }
  
  results.sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
  return results
}

function findSolution(id) {
  const index = data.solutions.findIndex(s => s.id === Number(id))
  if (index === -1) {
    return null
  }
  return data.solutions[index]
}

function updateSolution(id, updates) {
  const index = data.solutions.findIndex(s => s.id === Number(id))
  if (index === -1) {
    return false
  }
  data.solutions[index] = { ...data.solutions[index], ...updates, updated_at: new Date().toISOString() }
  saveData()
  return true
}

function createSolution(solution) {
  const newSolution = { id: data.solutions.length + 1, ...solution, likes_count: 0, views_count: 0, is_accepted: 0, created_at: new Date().toISOString(), updated_at: new Date().toISOString() }
  data.solutions.push(newSolution)
  
  if (solution.problem_id) {
    const problem = findProblem(solution.problem_id)
    if (problem) {
      problem.submit_count++
    }
  }
  
  saveData()
  return newSolution
}

function deleteSolution(id) {
  const index = data.solutions.findIndex(s => s.id === Number(id))
  if (index === -1) {
    return false
  }
  data.solutions.splice(index, 1)
  saveData()
  return true
}

function findComments(solutionId) {
  return data.comments.filter(c => c.solution_id === Number(solutionId)).sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
}

function createComment(comment) {
  const newComment = { id: data.comments.length + 1, ...comment, created_at: new Date().toISOString() }
  data.comments.push(newComment)
  saveData()
  return newComment
}

function findLike(userId, solutionId) {
  return data.likes.find(l => l.user_id === Number(userId) && l.solution_id === Number(solutionId))
}

function toggleLike(userId, solutionId) {
  const existing = findLike(userId, solutionId)
  const solution = findSolution(solutionId)
  
  if (existing) {
    data.likes = data.likes.filter(l => l.id !== existing.id)
    if (solution) solution.likes_count--
    return false
  } else {
    const newLike = { id: data.likes.length + 1, user_id: userId, solution_id: solutionId, created_at: new Date().toISOString() }
    data.likes.push(newLike)
    if (solution) solution.likes_count++
    saveData()
    return true
  }
}

function incrementViews(solutionId) {
  const solution = findSolution(solutionId)
  if (solution) {
    solution.views_count++
    saveData()
  }
}

module.exports = {
  initDatabase,
  findUser,
  findUsers,
  createUser,
  findProblem,
  findProblems,
  createProblem,
  findSolutions,
  findSolution,
  createSolution,
  updateSolution,
  deleteSolution,
  findComments,
  createComment,
  findLike,
  toggleLike,
  incrementViews,
  saveData,
  getData: () => data,
  getStats: () => ({
    problemsCount: data.problems.length,
    solutionsCount: data.solutions.length,
    usersCount: data.users.length
  })
}