(function () {
  'use strict';

  var KOREAN_AVERAGES = {
    DRESS: { warningThreshold: 2300000 },
    HALL: { warningThreshold: 13800000 },
    STUDIO: { warningThreshold: 5175000 },
    CATERING: { warningThreshold: 8050000 },
    FLOWERS: { warningThreshold: 3450000 },
    PHOTOGRAPHY: { warningThreshold: 4025000 },
    VIDEO: { warningThreshold: 4600000 },
    MUSIC: { warningThreshold: 1725000 },
    INVITATION: { warningThreshold: 920000 },
    INVITATION_PARTY: { warningThreshold: 1150000 },
    TRANSPORTATION: { warningThreshold: 1725000 },
    MEETING: { warningThreshold: 2300000 },
    OTHER: { warningThreshold: 1725000 }
  };

  var CATEGORY_NAMES = {
    DRESS: '드레스', HALL: '예식장', STUDIO: '스튜디오', CATERING: '식음료',
    FLOWERS: '꽃', PHOTOGRAPHY: '사진', VIDEO: '영상', MUSIC: '음악',
    INVITATION: '청첩장', INVITATION_PARTY: '청첩장 모임', TRANSPORTATION: '교통',
    MEETING: '상견례', OTHER: '기타'
  };

  var CHART_COLORS = {
    DRESS: '#E57373', HALL: '#42A5F5', STUDIO: '#FFB74D', CATERING: '#66BB6A',
    FLOWERS: '#F06292', PHOTOGRAPHY: '#BA68C8', VIDEO: '#4DD0E1', MUSIC: '#FFD54F',
    INVITATION: '#F48FB1', INVITATION_PARTY: '#FF8A65', TRANSPORTATION: '#5C6BC0',
    MEETING: '#81C784', OTHER: '#90A4AE'
  };

  var QUOTES = [
    '"성공적인 결혼은 항상 같은 사람과 여러 번 사랑에 빠지는 것을 필요로 한다."',
    '"결혼은 단순히 만들어진 완제품이 아니라, 매일매일 고쳐 나가는 미완성 교향곡이다."',
    '"사랑은 서로 마주 보는 것이 아니라, 함께 같은 방향을 바라보는 것이다."',
    '"행복한 결혼 생활을 원한다면, 눈은 반쯤 감고 입은 무겁게 하라."',
    '"부부는 서로의 부족함을 채워주는 퍼즐 조각과 같다."',
    '"가정은 세상에서 가장 따뜻한 학교다."'
  ];

  function formatCurrency(amount) {
    return new Intl.NumberFormat('ko-KR', { style: 'currency', currency: 'KRW', maximumFractionDigits: 0 }).format(amount);
  }

  function getTotalExpenseCost(exp) {
    var c = exp.costs || {};
    return (c.base || 0) + (c.essentialExtra || 0) + (c.optionalExtra || 0);
  }

  function getRemainingBudget(data) {
    var total = (data.profile && data.profile.totalBudget) || 0;
    var spent = (data.expenses || []).filter(function (e) { return e.status !== 'CANCELLED'; }).reduce(function (s, e) { return s + getTotalExpenseCost(e); }, 0);
    return total - spent;
  }

  function getDaysUntilWedding(weddingDate) {
    if (!weddingDate) return 0;
    var today = new Date();
    today.setHours(0, 0, 0, 0);
    var w = new Date(weddingDate);
    w.setHours(0, 0, 0, 0);
    return Math.ceil((w.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
  }

  function getDDayString(weddingDate) {
    var d = getDaysUntilWedding(weddingDate);
    if (d > 0) return 'D-' + d;
    if (d === 0) return 'D-Day';
    return 'D+' + Math.abs(d);
  }

  function getDDayMessage(daysLeft) {
    if (daysLeft > 100) return '결혼까지 남은 기간, 힘내세요!';
    if (daysLeft > 50) return '100일도 채 남지 않았어요. 힘내세요!';
    if (daysLeft > 10) return '조금만 더 힘내세요!';
    if (daysLeft > 0) return '좀만 더 힘내세요!';
    if (daysLeft === 0) return '축하합니다! 결혼 🎉';
    return '결혼을 축하해요 💒';
  }

  function getCategoryName(cat) {
    return CATEGORY_NAMES[cat] || cat || '';
  }

  function isExpenseOverpriced(exp) {
    var avg = KOREAN_AVERAGES[exp.category];
    if (!avg) return false;
    return getTotalExpenseCost(exp) > avg.warningThreshold;
  }

  function normalizeWguardData(parsed) {
    var def = {
      weddingDate: '',
      totalBudget: 50000000,
      groomGuests: 0,
      brideGuests: 0,
      mealCostPerPerson: 60000,
      physicalInvitationCount: 0,
      invitationPartyCount: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    var p = parsed && parsed.profile;
    return {
      profile: p && typeof p === 'object' ? {
        weddingDate: typeof p.weddingDate === 'string' ? p.weddingDate : def.weddingDate,
        totalBudget: typeof p.totalBudget === 'number' ? p.totalBudget : def.totalBudget,
        groomGuests: typeof p.groomGuests === 'number' ? p.groomGuests : def.groomGuests,
        brideGuests: typeof p.brideGuests === 'number' ? p.brideGuests : def.brideGuests,
        mealCostPerPerson: typeof p.mealCostPerPerson === 'number' ? p.mealCostPerPerson : def.mealCostPerPerson,
        physicalInvitationCount: typeof p.physicalInvitationCount === 'number' ? p.physicalInvitationCount : def.physicalInvitationCount,
        invitationPartyCount: typeof p.invitationPartyCount === 'number' ? p.invitationPartyCount : def.invitationPartyCount,
        createdAt: p.createdAt || def.createdAt,
        updatedAt: p.updatedAt || def.updatedAt
      } : def,
      expenses: Array.isArray(parsed.expenses) ? parsed.expenses : [],
      checklists: Array.isArray(parsed.checklists) ? parsed.checklists : [],
      gifts: Array.isArray(parsed.gifts) ? parsed.gifts : [],
      version: parsed.version || '1.0.0',
      exportedAt: parsed.exportedAt
    };
  }

  function getEffectiveDueStr(task, weddingDate) {
    if (task.dueDate) return task.dueDate;
    if (!weddingDate || task.dueDday == null) return null;
    var d = new Date(weddingDate);
    d.setDate(d.getDate() + task.dueDday);
    return d.toISOString().slice(0, 10);
  }

  function getDueLabel(dueStr, weddingDate) {
    if (!dueStr) return '-';
    var today = new Date();
    today.setHours(0, 0, 0, 0);
    var due = new Date(dueStr);
    due.setHours(0, 0, 0, 0);
    var days = Math.ceil((due.getTime() - today.getTime()) / (24 * 60 * 60 * 1000));
    var label = days > 0 ? 'D-' + days : days === 0 ? 'D-Day' : 'D+' + Math.abs(days);
    return label + ' (' + dueStr + ')';
  }

  var currentData = null;

  function renderDashboard(data) {
    currentData = data;
    var profile = data.profile;
    var weddingDate = profile.weddingDate;
    var remaining = getRemainingBudget(data);
    var totalBudget = profile.totalBudget || 1;
    var totalSpent = totalBudget - remaining;
    var pct = (totalSpent / totalBudget) * 100;
    var daysLeft = getDaysUntilWedding(weddingDate);
    var budgetColor = remaining < 0 || pct > 90 ? '#E91E63' : pct > 70 ? '#ff9800' : '#4caf50';

    document.getElementById('upload-section').setAttribute('hidden', '');
    document.getElementById('dashboard').removeAttribute('hidden');

    document.getElementById('dday-text').textContent = getDDayString(weddingDate);
    document.getElementById('dday-message').textContent = getDDayMessage(daysLeft);

    document.getElementById('budget-amount').textContent = formatCurrency(remaining);
    document.getElementById('budget-amount').style.color = budgetColor;
    document.getElementById('budget-bar-fill').style.width = Math.min(pct, 100) + '%';
    document.getElementById('budget-bar-fill').style.backgroundColor = budgetColor;
    document.getElementById('budget-subtext').textContent = '사용: ' + formatCurrency(totalSpent) + ' / 총 예산: ' + formatCurrency(totalBudget);

    var groom = profile.groomGuests || 0;
    var bride = profile.brideGuests || 0;
    var meal = profile.mealCostPerPerson || 60000;
    var totalGuests = groom + bride;
    var expectedMeal = totalGuests * meal;
    document.getElementById('guest-row').innerHTML =
      '<span class="guest-badge guest-groom">신랑 ' + groom + '명</span><span class="guest-badge guest-bride">신부 ' + bride + '명</span>';
    document.getElementById('guest-total').innerHTML = '총 예상 하객 <strong>' + totalGuests + '명</strong>';
    document.getElementById('guest-meal').textContent = '1인 식대 ' + formatCurrency(meal) + ' → 예상 식대 총 ' + formatCurrency(expectedMeal);
    document.getElementById('guest-extra').textContent = '실물 청첩장: ' + (profile.physicalInvitationCount || 0) + '장 · 청첩장 모임: ' + (profile.invitationPartyCount || 0) + '명';

    var overpriced = data.expenses.filter(function (e) { return e.status !== 'CANCELLED' && isExpenseOverpriced(e); });
    var wCard = document.getElementById('warning-card');
    if (overpriced.length > 0) {
      wCard.removeAttribute('hidden');
      document.getElementById('warning-count').textContent = overpriced.length;
      document.getElementById('warning-list').innerHTML = overpriced.slice(0, 5).map(function (e) {
        return '<li>' + getCategoryName(e.category) + ' - ' + (e.vendor || '') + ' (' + formatCurrency(getTotalExpenseCost(e)) + ')</li>';
      }).join('');
    } else {
      wCard.setAttribute('hidden', '');
    }

    var active = data.expenses.filter(function (e) { return e.status !== 'CANCELLED'; });
    var completedTotal = active.filter(function (e) { return e.status === 'COMPLETED'; }).reduce(function (s, e) { return s + getTotalExpenseCost(e); }, 0);
    var reservedTotal = active.filter(function (e) { return e.status === 'RESERVED'; }).reduce(function (s, e) { return s + getTotalExpenseCost(e); }, 0);
    var remainingPct = (remaining / totalBudget) * 100;
    var completedPct = (completedTotal / totalBudget) * 100;
    var reservedPct = (reservedTotal / totalBudget) * 100;

    var byCat = {};
    active.forEach(function (e) {
      var cat = e.category;
      byCat[cat] = (byCat[cat] || 0) + getTotalExpenseCost(e);
    });
    var byCategory = Object.keys(byCat).map(function (c) { return { category: c, total: byCat[c] }; }).sort(function (a, b) { return b.total - a.total; });
    var sumByCat = byCategory.reduce(function (s, x) { return s + x.total; }, 0);

    var chartWrap = document.getElementById('chart-bar-wrap');
    if (sumByCat > 0) {
      chartWrap.innerHTML = byCategory.map(function (x) {
        var w = ((x.total / sumByCat) * 100).toFixed(2);
        return '<div class="chart-segment" style="width:' + w + '%;background-color:' + (CHART_COLORS[x.category] || '#E0E0E0') + '"></div>';
      }).join('');
    } else {
      chartWrap.innerHTML = '';
    }

    document.getElementById('chart-legend').innerHTML =
      '<div class="chart-row"><span class="chart-label">남은 예산</span><span class="chart-value" style="color:' + (remaining >= 0 ? '#4caf50' : '#E91E63') + '">' + formatCurrency(remaining) + '</span><span class="chart-pct">' + remainingPct.toFixed(1) + '%</span></div>' +
      '<div class="chart-row"><span class="chart-label">지출 완료</span><span class="chart-value">' + formatCurrency(completedTotal) + '</span><span class="chart-pct">' + completedPct.toFixed(1) + '%</span></div>' +
      '<div class="chart-row"><span class="chart-label">지출 예정</span><span class="chart-value">' + formatCurrency(reservedTotal) + '</span><span class="chart-pct">' + reservedPct.toFixed(1) + '%</span></div>';

    document.getElementById('category-legend').innerHTML = byCategory.slice(0, 6).map(function (x) {
      var pct = ((x.total / sumByCat) * 100).toFixed(0);
      return '<span class="category-legend-item"><span class="category-dot" style="background-color:' + (CHART_COLORS[x.category] || '#E0E0E0') + '"></span>' + getCategoryName(x.category) + ' ' + pct + '%</span>';
    }).join('');

    document.getElementById('sum-expenses').textContent = data.expenses.length;
    document.getElementById('sum-completed').textContent = data.expenses.filter(function (e) { return e.status === 'COMPLETED'; }).length;
    var done = data.checklists.filter(function (t) { return t.status; }).length;
    document.getElementById('sum-checklist').textContent = done + '/' + data.checklists.length + ' 완료';
    document.getElementById('sum-gifts').textContent = (data.gifts || []).length;

    document.getElementById('quote-text').textContent = QUOTES[Math.floor(Math.random() * QUOTES.length)];

    var tbody = document.getElementById('expense-tbody');
    if (data.expenses.length === 0) {
      tbody.innerHTML = '<tr><td colspan="8" class="empty-msg">등록된 지출이 없습니다.</td></tr>';
    } else {
      tbody.innerHTML = data.expenses.map(function (e) {
        var total = getTotalExpenseCost(e);
        var over = isExpenseOverpriced(e);
        var statusClass = e.status === 'COMPLETED' ? 'completed' : e.status === 'RESERVED' ? 'pending' : 'status-cancelled';
        var statusText = e.status === 'COMPLETED' ? '완료' : e.status === 'RESERVED' ? '예약' : '취소';
        var rowClass = over ? 'overpriced-row' : '';
        var c = e.costs || {};
        return '<tr class="' + rowClass + '"><td>' + getCategoryName(e.category) + '</td><td>' + (e.vendor || '') + '</td><td class="amount">' + formatCurrency(c.base || 0) + '</td><td class="amount">' + formatCurrency(c.essentialExtra || 0) + '</td><td class="amount">' + formatCurrency(c.optionalExtra || 0) + '</td><td class="amount">' + formatCurrency(total) + '</td><td><span class="status-badge ' + statusClass + '">' + statusText + '</span></td><td>' + (over ? '⚠️' : '') + '</td></tr>';
      }).join('');
    }

    var clSection = document.getElementById('checklist-section');
    if (data.checklists.length > 0) {
      clSection.removeAttribute('hidden');
      document.getElementById('checklist-tbody').innerHTML = data.checklists.map(function (task) {
        var dueStr = getEffectiveDueStr(task, weddingDate);
        var dueLabel = getDueLabel(dueStr, weddingDate);
        var catName = task.category === 'GENERAL' ? '일반' : getCategoryName(task.category);
        return '<tr><td>' + (task.taskName || '') + '</td><td>' + catName + '</td><td>' + dueLabel + '</td><td><span class="status-badge ' + (task.status ? 'completed' : 'pending') + '">' + (task.status ? '완료' : '미완료') + '</span></td></tr>';
      }).join('');
    } else {
      clSection.setAttribute('hidden', '');
    }

    var gifts = data.gifts || [];
    var gSection = document.getElementById('gifts-section');
    if (gifts.length > 0) {
      gSection.removeAttribute('hidden');
      document.getElementById('gifts-tbody').innerHTML = gifts.map(function (g) {
        return '<tr><td>' + (g.name || '') + '</td><td>' + formatCurrency(g.amount || 0) + '</td><td>' + formatCurrency(g.mealCost || 0) + '</td><td>' + formatCurrency(g.difference || 0) + '</td><td>' + (g.contact || '-') + '</td><td>' + (g.relationship || '-') + '</td><td>' + (g.paymentMethod || '-') + '</td></tr>';
      }).join('');
    } else {
      gSection.setAttribute('hidden', '');
    }
  }

  function clearDashboard() {
    currentData = null;
    document.getElementById('dashboard').setAttribute('hidden', '');
    document.getElementById('upload-section').removeAttribute('hidden');
    document.getElementById('file-input').value = '';
  }

  function handleFile(e) {
    var file = e.target.files[0];
    if (!file) return;
    var reader = new FileReader();
    reader.onload = function (ev) {
      try {
        var parsed = JSON.parse(ev.target.result);
        var data = normalizeWguardData(parsed);
        renderDashboard(data);
      } catch (err) {
        alert('파일을 읽는 중 오류가 발생했습니다.');
        console.error(err);
      }
    };
    reader.readAsText(file, 'UTF-8');
  }

  function exportPDF() {
    if (!currentData) { alert('먼저 .wguard 파일을 불러오세요.'); return; }
    var doc = new jspdf.jsPDF();
    doc.setFontSize(20);
    doc.text('Wedding Guard - 지출 내역서', 14, 20);
    doc.setFontSize(12);
    var y = 30;
    doc.text('결혼식 날짜: ' + currentData.profile.weddingDate, 14, y);
    y += 6;
    doc.text('총 예산: ' + formatCurrency(currentData.profile.totalBudget), 14, y);
    y += 10;
    var rows = currentData.expenses.map(function (e) {
      return [getCategoryName(e.category), e.vendor || '', formatCurrency((e.costs || {}).base || 0), formatCurrency(getTotalExpenseCost(e)), e.status];
    });
    doc.autoTable({
      head: [['Category', 'Vendor', 'Base', 'Total', 'Status']],
      body: rows,
      startY: y,
      styles: { fontSize: 9 }
    });
    y = doc.lastAutoTable.finalY + 10;
    var totalSpent = currentData.expenses.filter(function (e) { return e.status !== 'CANCELLED'; }).reduce(function (s, e) { return s + getTotalExpenseCost(e); }, 0);
    doc.text('Total: ' + formatCurrency(totalSpent) + '  Remaining: ' + formatCurrency(getRemainingBudget(currentData)), 14, y);
    doc.save('wedding-guard-' + currentData.profile.weddingDate + '.pdf');
  }

  function exportExcel() {
    if (!currentData) { alert('먼저 .wguard 파일을 불러오세요.'); return; }
    var wb = XLSX.utils.book_new();
    var expensesData = [
      ['카테고리', '업체명', '기본', '필수추가', '선택추가', '총액', '상태', '메모'],
      ...currentData.expenses.map(function (e) {
        var c = e.costs || {};
        return [getCategoryName(e.category), e.vendor || '', c.base || 0, c.essentialExtra || 0, c.optionalExtra || 0, getTotalExpenseCost(e), e.status, e.memo || ''];
      })
    ];
    var ws = XLSX.utils.aoa_to_sheet(expensesData);
    XLSX.utils.book_append_sheet(wb, ws, '지출');
    var totalSpent = currentData.expenses.filter(function (e) { return e.status !== 'CANCELLED'; }).reduce(function (s, e) { return s + getTotalExpenseCost(e); }, 0);
    var summary = [
      ['항목', '값'],
      ['결혼식 날짜', currentData.profile.weddingDate],
      ['총 예산', currentData.profile.totalBudget],
      ['총 지출', totalSpent],
      ['남은 예산', getRemainingBudget(currentData)],
      ['예상 하객(신랑)', currentData.profile.groomGuests || 0],
      ['예상 하객(신부)', currentData.profile.brideGuests || 0],
      ['1인 식대', currentData.profile.mealCostPerPerson || 60000]
    ];
    XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(summary), '요약');
    if (currentData.checklists.length > 0) {
      XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([
        ['작업', '카테고리', '상태', '완료일'],
        ...currentData.checklists.map(function (t) {
          return [t.taskName, t.category === 'GENERAL' ? '일반' : getCategoryName(t.category), t.status ? '완료' : '미완료', t.completedAt || ''];
        })
      ]), '체크리스트');
    }
    var gifts = currentData.gifts || [];
    if (gifts.length > 0) {
      XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([
        ['성함', '금액', '식대', '차액', '연락처', '관계', '결제수단'],
        ...gifts.map(function (g) { return [g.name, g.amount, g.mealCost, g.difference, g.contact || '', g.relationship || '', g.paymentMethod || '']; })
      ]), '축의금');
    }
    XLSX.writeFile(wb, 'wedding-guard-' + currentData.profile.weddingDate + '.xlsx');
  }

  document.getElementById('file-input').addEventListener('change', handleFile);
  document.getElementById('clear-btn').addEventListener('click', clearDashboard);
  document.getElementById('btn-pdf').addEventListener('click', exportPDF);
  document.getElementById('btn-excel').addEventListener('click', exportExcel);
})();
