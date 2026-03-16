/* ============================
   IUB CGPA Calculator — Logic
   ============================ */

// IUB Grading Scale
const GRADE_POINTS = {
    'A':  4.0,
    'A-': 3.7,
    'B+': 3.3,
    'B':  3.0,
    'B-': 2.7,
    'C+': 2.3,
    'C':  2.0,
    'C-': 1.7,
    'D+': 1.3,
    'D':  1.0,
    'F':  0.0
};



// DOM references
const courseRowsContainer = document.getElementById('courseRows');
const addRowBtn = document.getElementById('addRowBtn');
const add5RowBtn = document.getElementById('add5RowBtn');
const resetBtn = document.getElementById('resetBtn');
const prevCGPAInput = document.getElementById('prevCGPA');
const prevCreditsInput = document.getElementById('prevCredits');
const cgpaValueEl = document.getElementById('cgpaValue');
const ringFillEl = document.getElementById('ringFill');
const totalCreditsEl = document.getElementById('totalCredits');
const totalCoursesEl = document.getElementById('totalCourses');

const themeToggle = document.getElementById('themeToggle');
const sunIcon = document.getElementById('sunIcon');
const moonIcon = document.getElementById('moonIcon');

let rowCount = 0;

// ---- Theme Management ----
function initTheme() {
    const saved = localStorage.getItem('iub-cgpa-theme');
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const isDark = saved ? saved === 'dark' : prefersDark;
    setTheme(isDark);
}

function setTheme(isDark) {
    document.documentElement.setAttribute('data-theme', isDark ? 'dark' : 'light');
    sunIcon.style.display = isDark ? 'none' : 'block';
    moonIcon.style.display = isDark ? 'block' : 'none';
    localStorage.setItem('iub-cgpa-theme', isDark ? 'dark' : 'light');
}

themeToggle.addEventListener('click', () => {
    const current = document.documentElement.getAttribute('data-theme');
    setTheme(current !== 'dark');
});

// ---- Course Row Management ----
function createCourseRow(data = {}) {
    rowCount++;
    const row = document.createElement('div');
    row.className = 'course-row';
    row.dataset.row = rowCount;

    const gradeOptions = Object.keys(GRADE_POINTS)
        .map(g => `<option value="${g}" ${data.grade === g ? 'selected' : ''}>${g}</option>`)
        .join('');

    row.innerHTML = `
        <div class="row-num">${rowCount}</div>
        <input type="text" placeholder="Course name" value="${data.name || ''}" class="course-name" aria-label="Course name">
        <input type="number" placeholder="3" value="${data.credits || ''}" min="0" max="9" step="1" class="course-credits" aria-label="Credits">
        <select class="course-grade" aria-label="Grade">
            <option value="" ${!data.grade ? 'selected' : ''} disabled>Grade</option>
            ${gradeOptions}
        </select>
        <button class="delete-row-btn" aria-label="Remove course" title="Remove course">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
        </button>
    `;

    // Event listeners
    const nameInput = row.querySelector('.course-name');
    const creditsInput = row.querySelector('.course-credits');
    const gradeSelect = row.querySelector('.course-grade');
    const deleteBtn = row.querySelector('.delete-row-btn');

    nameInput.addEventListener('input', () => { calculate(); saveState(); });
    creditsInput.addEventListener('input', () => { calculate(); saveState(); });
    gradeSelect.addEventListener('change', () => { calculate(); saveState(); });
    deleteBtn.addEventListener('click', () => {
        row.style.animation = 'fadeOut 0.2s ease forwards';
        setTimeout(() => {
            row.remove();
            renumberRows();
            calculate();
            saveState();
        }, 200);
    });

    courseRowsContainer.appendChild(row);
    return row;
}

function renumberRows() {
    const rows = courseRowsContainer.querySelectorAll('.course-row');
    rowCount = 0;
    rows.forEach((row, i) => {
        rowCount = i + 1;
        row.dataset.row = rowCount;
        row.querySelector('.row-num').textContent = rowCount;
    });
}

// Add fadeOut animation
if (!document.querySelector('#fadeOutStyle')) {
    const style = document.createElement('style');
    style.id = 'fadeOutStyle';
    style.textContent = `
        @keyframes fadeOut {
            to { opacity: 0; transform: translateY(-8px); }
        }
    `;
    document.head.appendChild(style);
}

// ---- Calculation ----
function calculate() {
    const prevCGPA = parseFloat(prevCGPAInput.value) || 0;
    const prevCredits = parseFloat(prevCreditsInput.value) || 0;

    let currentGradePoints = 0;
    let currentCredits = 0;
    let courseCount = 0;

    const rows = courseRowsContainer.querySelectorAll('.course-row');
    rows.forEach(row => {
        const credits = parseFloat(row.querySelector('.course-credits').value);
        const grade = row.querySelector('.course-grade').value;

        if (credits > 0 && grade && GRADE_POINTS.hasOwnProperty(grade)) {
            currentGradePoints += GRADE_POINTS[grade] * credits;
            currentCredits += credits;
            courseCount++;
        }
    });

    const totalGradePoints = (prevCGPA * prevCredits) + currentGradePoints;
    const totalCredits = prevCredits + currentCredits;
    let cgpa = totalCredits > 0 ? totalGradePoints / totalCredits : 0;
    cgpa = Math.round(cgpa * 100) / 100;

    // Update display
    cgpaValueEl.textContent = cgpa.toFixed(2);
    totalCreditsEl.textContent = totalCredits;
    totalCoursesEl.textContent = courseCount;

    // Update ring
    const circumference = 2 * Math.PI * 52; // r=52
    const progress = cgpa / 4.0;
    const offset = circumference - (progress * circumference);
    ringFillEl.style.strokeDashoffset = offset;

    // Color the ring based on CGPA
    if (cgpa >= 3.5) {
        ringFillEl.style.stroke = 'var(--green)';
    } else if (cgpa >= 3.0) {
        ringFillEl.style.stroke = 'var(--accent)';
    } else if (cgpa >= 2.0) {
        ringFillEl.style.stroke = 'var(--amber)';
    } else if (cgpa > 0) {
        ringFillEl.style.stroke = 'var(--red)';
    } else {
        ringFillEl.style.stroke = 'var(--accent)';
    }

}

// ---- LocalStorage ----
function saveState() {
    const state = {
        prevCGPA: prevCGPAInput.value,
        prevCredits: prevCreditsInput.value,
        courses: []
    };

    const rows = courseRowsContainer.querySelectorAll('.course-row');
    rows.forEach(row => {
        state.courses.push({
            name: row.querySelector('.course-name').value,
            credits: row.querySelector('.course-credits').value,
            grade: row.querySelector('.course-grade').value
        });
    });

    localStorage.setItem('iub-cgpa-state', JSON.stringify(state));
}

function loadState() {
    const saved = localStorage.getItem('iub-cgpa-state');
    if (saved) {
        try {
            const state = JSON.parse(saved);
            prevCGPAInput.value = state.prevCGPA || '';
            prevCreditsInput.value = state.prevCredits || '';

            if (state.courses && state.courses.length > 0) {
                state.courses.forEach(course => createCourseRow(course));
            } else {
                // Default 5 empty rows
                for (let i = 0; i < 5; i++) createCourseRow();
            }

            calculate();
        } catch (e) {
            // Corrupt data, reset
            for (let i = 0; i < 5; i++) createCourseRow();
        }
    } else {
        // First visit - 5 empty rows
        for (let i = 0; i < 5; i++) createCourseRow();
    }
}

// ---- Reset ----
function resetAll() {
    prevCGPAInput.value = '';
    prevCreditsInput.value = '';
    courseRowsContainer.innerHTML = '';
    rowCount = 0;
    for (let i = 0; i < 5; i++) createCourseRow();
    calculate();
    localStorage.removeItem('iub-cgpa-state');
    saveState();
}

// ---- Event Listeners ----
addRowBtn.addEventListener('click', () => {
    createCourseRow();
    saveState();
    // Scroll to the new row
    const lastRow = courseRowsContainer.lastElementChild;
    lastRow.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    lastRow.querySelector('.course-name').focus();
});

add5RowBtn.addEventListener('click', () => {
    for (let i = 0; i < 5; i++) createCourseRow();
    saveState();
});

resetBtn.addEventListener('click', resetAll);

prevCGPAInput.addEventListener('input', () => {
    calculate();
    saveState();
});

prevCreditsInput.addEventListener('input', () => {
    calculate();
    saveState();
});

// ---- Initialize ----
initTheme();
loadState();
