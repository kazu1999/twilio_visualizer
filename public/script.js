class TwilioFlowHistory {
    constructor() {
        this.flows = [];
        this.selectedFlow = null;
        this.executions = [];
        this.functions = [];
        this.autoRefreshInterval = null;
        this.isAutoRefreshing = false;
        
        this.init();
    }

    async init() {
        this.bindEvents();
        await this.loadFlows();
        this.setupAutoRefresh();
    }

    // Show loading state
    showLoading(elementId) {
      const element = document.getElementById(elementId);
      if (element) {
        element.innerHTML = '<div class="loading">読み込み中...</div>';
      }
    }

    // Functions related methods
    async loadFunctions() {
      try {
        this.showLoading('functionList');
        const response = await fetch('/api/functions');
        const result = await response.json();
        
        if (result.success) {
          this.functions = result.data;
          this.renderFunctions();
          
          // Display server logs in browser console if available
          if (result.logs && result.logs.length > 0) {
            console.group('🔍 Functions API Server Logs');
            result.logs.forEach(log => console.log(log));
            console.groupEnd();
          }
        } else {
          this.showError('Functions の読み込みに失敗しました: ' + result.error);
        }
      } catch (error) {
        console.error('Error loading Functions:', error);
        this.showError('Functions の読み込みに失敗しました: ' + error.message);
      }
    }

    // Load Function logs
    async loadFunctionLogs(functionSid) {
      try {
        const response = await fetch(`/api/functions/${functionSid}/logs?limit=100`);
        const result = await response.json();
        
        if (result.success) {
          this.showFunctionLogsModal(result.data, result.functionDetails);
          
          // Display server logs in browser console if available
          if (result.logs && result.logs.length > 0) {
            console.group(`🔍 Function Logs API Server Logs (${functionSid})`);
            result.logs.forEach(log => console.log(log));
            console.groupEnd();
          }
        } else {
          this.showError('Function ログの読み込みに失敗しました: ' + result.error);
        }
      } catch (error) {
        console.error('Error loading function logs:', error);
        this.showError('Function ログの読み込みに失敗しました: ' + error.message);
      }
    }

    // Render Functions list
    renderFunctions() {
      const functionsList = document.getElementById('functionList');
      
      if (this.functions.length === 0) {
        functionsList.innerHTML = '<div class="empty-state">Functions が見つかりません</div>';
        return;
      }

      functionsList.innerHTML = this.functions.map(func => `
        <div class="function-item" data-function-sid="${func.sid}" data-service-sid="${func.serviceSid}">
          <div class="function-name">${func.friendlyName || 'Unnamed Function'}</div>
          <div class="function-service">${func.serviceName}</div>
          <div style="font-size: 0.8em; color: #6c757d; margin-top: 5px;">
            SID: ${func.sid} | 作成日: ${this.formatDate(func.dateCreated)}
          </div>
        </div>
      `).join('');

      // Add click events to function items
      functionsList.querySelectorAll('.function-item').forEach(item => {
        item.addEventListener('click', () => {
          const functionSid = item.dataset.functionSid;
          this.loadFunctionLogs(functionSid);
        });
      });
    }

    showFunctionLogsModal(logs, functionDetails) {
        const modalBody = document.getElementById('modalBody');
        const functionName = functionDetails?.friendlyName || 'Unknown Function';
        
        modalBody.innerHTML = `
            <div class="execution-detail-item">
                <div class="execution-detail-label">Function 名</div>
                <div class="execution-detail-value">${functionName}</div>
            </div>
            <div class="execution-detail-item">
                <div class="execution-detail-label">Function SID</div>
                <div class="execution-detail-value">${functionDetails?.sid || 'Unknown'}</div>
            </div>
            <div class="execution-detail-item">
                <div class="execution-detail-label">作成日</div>
                <div class="execution-detail-value">${this.formatDate(functionDetails?.dateCreated)}</div>
            </div>
            <div class="execution-detail-item">
                <div class="execution-detail-label">更新日</div>
                <div class="execution-detail-value">${this.formatDate(functionDetails?.dateUpdated)}</div>
            </div>
            <div class="execution-detail-item">
                <div class="execution-detail-label">ログ件数</div>
                <div class="execution-detail-value">${logs.length} 件</div>
            </div>
            <div class="execution-detail-item">
                <div class="execution-detail-label">ログ詳細</div>
                <div class="execution-detail-value">
                    ${logs.length > 0 ? logs.map(log => `
                        <div style="margin-bottom: 10px; padding: 8px; border-left: 3px solid #e2e8f0; background: #f7fafc;">
                            <div style="display: flex; justify-content: space-between; margin-bottom: 5px;">
                                <span class="log-level ${log.level}">${log.level.toUpperCase()}</span>
                                <span style="color: #718096;">${this.formatDate(log.dateCreated)}</span>
                            </div>
                            <div style="color: #2d3748;">${log.message}</div>
                        </div>
                    `).join('') : '<div style="color: #718096;">ログがありません</div>'}
                </div>
            </div>
        `;

        document.getElementById('modalTitle').textContent = `Function ログ: ${functionName}`;
        document.getElementById('executionModal').style.display = 'block';
    }

    enableFunctionControls() {
        document.getElementById('refreshFunctionsBtn').disabled = false;
    }

    async refreshFunctionLogs() {
        if (this.functions && this.functions.length > 0) {
            await this.loadFunctions();
        }
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    bindEvents() {
        // Flow selector change
        document.getElementById('flowSelector').addEventListener('change', (e) => {
            this.selectedFlow = e.target.value;
            if (this.selectedFlow) {
                this.loadExecutions();
            } else {
                this.clearExecutions();
            }
        });

        // Refresh button
        document.getElementById('refreshBtn').addEventListener('click', () => {
            if (this.selectedFlow) {
                this.loadExecutions();
            }
        });

        // Auto refresh button
        document.getElementById('autoRefreshBtn').addEventListener('click', () => {
            this.toggleAutoRefresh();
        });

        // Functions
        document.getElementById('loadFunctionsBtn').addEventListener('click', () => {
          this.loadFunctions();
        });

        // Functions refresh button
        document.getElementById('refreshFunctionsBtn').addEventListener('click', () => {
            this.refreshFunctionLogs();
        });

        // Modal close
        document.querySelector('.close').addEventListener('click', () => {
            this.closeModal();
        });

        // Close modal when clicking outside
        window.addEventListener('click', (e) => {
            if (e.target.classList.contains('modal')) {
                this.closeModal();
            }
        });
    }

    async loadFlows() {
        try {
            const response = await fetch('/api/flows');
            const result = await response.json();
            
            if (result.success) {
                this.flows = result.data;
                this.renderFlows();
                this.populateFlowSelector();
            } else {
                this.showError('フローの読み込みに失敗しました');
            }
        } catch (error) {
            console.error('Error loading flows:', error);
            this.showError('フローの読み込み中にエラーが発生しました');
        }
    }

    async loadExecutions() {
        if (!this.selectedFlow) return;

        try {
            const response = await fetch(`/api/flows/${this.selectedFlow}/executions?limit=100`);
            const result = await response.json();
            
            if (result.success) {
                this.executions = result.data;
                this.renderExecutions();
            } else {
                this.showError('実行履歴の読み込みに失敗しました');
            }
        } catch (error) {
            console.error('Error loading executions:', error);
            this.showError('実行履歴の読み込み中にエラーが発生しました');
        }
    }

    renderFlows() {
        const flowList = document.getElementById('flowList');
        
        if (this.flows.length === 0) {
            flowList.innerHTML = '<div class="empty-state">フローが見つかりません</div>';
            return;
        }

        flowList.innerHTML = this.flows.map(flow => `
            <div class="flow-item" data-flow-sid="${flow.sid}">
                <div class="flow-header">
                    <div class="flow-name">${flow.friendlyName || 'Unnamed Flow'}</div>
                    <div class="flow-status ${flow.status}">${this.getStatusText(flow.status)}</div>
                </div>
                <div class="flow-details">
                    <div><strong>SID:</strong> ${flow.sid}</div>
                    <div><strong>作成日:</strong> ${this.formatDate(flow.dateCreated)}</div>
                    <div><strong>更新日:</strong> ${this.formatDate(flow.dateUpdated)}</div>
                    <div><strong>状態:</strong> ${this.getStatusText(flow.status)}</div>
                </div>
            </div>
        `).join('');

        // Add click events to flow items
        flowList.querySelectorAll('.flow-item').forEach(item => {
            item.addEventListener('click', () => {
                const flowSid = item.dataset.flowSid;
                document.getElementById('flowSelector').value = flowSid;
                this.selectedFlow = flowSid;
                this.loadExecutions();
                
                // Update active state
                document.querySelectorAll('.flow-item').forEach(f => f.classList.remove('active'));
                item.classList.add('active');
            });
        });
    }

    renderExecutions() {
        const executionList = document.getElementById('executionList');
        
        if (this.executions.length === 0) {
            executionList.innerHTML = '<div class="empty-state">実行履歴が見つかりません</div>';
            return;
        }

        executionList.innerHTML = this.executions.map(execution => `
            <div class="execution-item" data-execution-sid="${execution.sid}">
                <div class="execution-header">
                    <div class="execution-sid">${execution.sid}</div>
                    <div class="execution-status ${execution.status}">${this.getExecutionStatusText(execution.status)}</div>
                </div>
                <div class="execution-details">
                    <div><strong>開始時刻:</strong> ${this.formatDate(execution.dateCreated)}</div>
                    <div><strong>更新時刻:</strong> ${this.formatDate(execution.dateUpdated)}</div>
                    <div><strong>パラメータ:</strong> ${this.formatParameters(execution.parameters)}</div>
                    <div><strong>コンテキスト:</strong> ${this.formatContext(execution.context)}</div>
                </div>
            </div>
        `).join('');

        // Add click events to execution items
        executionList.querySelectorAll('.execution-item').forEach(item => {
            item.addEventListener('click', () => {
                const executionSid = item.dataset.executionSid;
                this.showExecutionDetails(executionSid);
            });
        });
    }

    populateFlowSelector() {
        const selector = document.getElementById('flowSelector');
        selector.innerHTML = '<option value="">フローを選択してください</option>';
        
        this.flows.forEach(flow => {
            const option = document.createElement('option');
            option.value = flow.sid;
            option.textContent = flow.friendlyName || flow.sid;
            selector.appendChild(option);
        });
    }

    async showExecutionDetails(executionSid) {
        try {
            if (!this.selectedFlow) {
                this.showError('フローが選択されていません');
                return;
            }
            
            console.log('Loading execution details for:', executionSid, 'in flow:', this.selectedFlow);
            const response = await fetch(`/api/executions/${executionSid}?flowSid=${this.selectedFlow}`);
            const result = await response.json();
            
            if (result.success) {
                console.log('Execution details loaded:', result.data);
                this.renderExecutionModal(result.data);
                this.openModal();
            } else {
                console.error('Failed to load execution details:', result.error);
                this.showError('実行詳細の読み込みに失敗しました: ' + result.error);
            }
        } catch (error) {
            console.error('Error loading execution details:', error);
            this.showError('実行詳細の読み込み中にエラーが発生しました: ' + error.message);
        }
    }

    renderExecutionModal(execution) {
        const modalBody = document.getElementById('modalBody');
        
        // より詳細な情報を表示
        modalBody.innerHTML = `
            <div class="execution-detail-item">
                <div class="execution-detail-label">実行SID</div>
                <div class="execution-detail-value">${execution.sid || 'N/A'}</div>
            </div>
            <div class="execution-detail-item">
                <div class="execution-detail-label">状態</div>
                <div class="execution-detail-value">
                    <span class="execution-status ${execution.status}">${this.getExecutionStatusText(execution.status)}</span>
                </div>
            </div>
            <div class="execution-detail-item">
                <div class="execution-detail-label">開始時刻</div>
                <div class="execution-detail-value">${this.formatDate(execution.dateCreated)}</div>
            </div>
            <div class="execution-detail-item">
                <div class="execution-detail-label">更新時刻</div>
                <div class="execution-detail-value">${this.formatDate(execution.dateUpdated)}</div>
            </div>
            <div class="execution-detail-item">
                <div class="execution-detail-label">パラメータ</div>
                <div class="execution-detail-value">${this.formatParameters(execution.parameters)}</div>
            </div>
            <div class="execution-detail-item">
                <div class="execution-detail-label">コンテキスト</div>
                <div class="execution-detail-value">${this.formatContext(execution.context)}</div>
            </div>
            <div class="execution-detail-item">
                <div class="execution-detail-label">生データ（JSON）</div>
                <div class="execution-detail-value">
                    <pre>${JSON.stringify(execution, null, 2)}</pre>
                </div>
            </div>
        `;
    }

    openModal() {
        document.getElementById('executionModal').style.display = 'block';
    }

    closeModal() {
        document.getElementById('executionModal').style.display = 'none';
    }

    clearExecutions() {
        document.getElementById('executionList').innerHTML = 
            '<div class="empty-state">フローを選択して実行履歴を表示してください</div>';
    }

    toggleAutoRefresh() {
        const btn = document.getElementById('autoRefreshBtn');
        
        if (this.isAutoRefreshing) {
            this.stopAutoRefresh();
            btn.innerHTML = '<i class="fas fa-play"></i> 自動更新開始';
            btn.classList.remove('btn-danger');
            btn.classList.add('btn-secondary');
        } else {
            this.startAutoRefresh();
            btn.innerHTML = '<i class="fas fa-stop"></i> 自動更新停止';
            btn.classList.remove('btn-secondary');
            btn.classList.add('btn-danger');
        }
    }

    startAutoRefresh() {
        this.isAutoRefreshing = true;
        this.autoRefreshInterval = setInterval(() => {
            if (this.selectedFlow) {
                this.loadExecutions();
            }
        }, 10000); // Refresh every 10 seconds
    }

    stopAutoRefresh() {
        this.isAutoRefreshing = false;
        if (this.autoRefreshInterval) {
            clearInterval(this.autoRefreshInterval);
            this.autoRefreshInterval = null;
        }
    }

    setupAutoRefresh() {
        // Add CSS for danger button
        const style = document.createElement('style');
        style.textContent = '.btn-danger { background: #e53e3e !important; } .btn-danger:hover { background: #c53030 !important; }';
        document.head.appendChild(style);
    }

    getStatusText(status) {
        const statusMap = {
            'active': 'アクティブ',
            'draft': 'ドラフト',
            'published': '公開済み'
        };
        return statusMap[status] || status;
    }

    getExecutionStatusText(status) {
        const statusMap = {
            'active': '実行中',
            'completed': '完了',
            'failed': '失敗',
            'canceled': 'キャンセル'
        };
        return statusMap[status] || status;
    }

    formatDate(dateString) {
        if (!dateString) return 'N/A';
        const date = new Date(dateString);
        return date.toLocaleString('ja-JP', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit'
        });
    }

    formatParameters(parameters) {
        if (!parameters) return 'N/A';
        try {
            const parsed = typeof parameters === 'string' ? JSON.parse(parameters) : parameters;
            return Object.keys(parsed).length > 0 ? 
                Object.entries(parsed).map(([k, v]) => `${k}: ${v}`).join(', ') : 
                'パラメータなし';
        } catch {
            return parameters;
        }
    }

    formatContext(context) {
        if (!context) return 'N/A';
        try {
            const parsed = typeof context === 'string' ? JSON.parse(context) : context;
            return Object.keys(parsed).length > 0 ? 
                Object.entries(parsed).map(([k, v]) => `${k}: ${v}`).join(', ') : 
                'コンテキストなし';
        } catch {
            return context;
        }
    }

    formatJSON(data) {
        if (!data) return 'N/A';
        try {
            const parsed = typeof data === 'string' ? JSON.parse(data) : data;
            return JSON.stringify(parsed, null, 2);
        } catch {
            return data;
        }
    }

    showError(message) {
        // Better error display
        console.error('Error:', message);
        
        // Create error message element
        const errorDiv = document.createElement('div');
        errorDiv.className = 'error-message';
        errorDiv.innerHTML = `
            <strong>エラーが発生しました:</strong><br>
            ${message}
        `;
        
        // Insert error message at the top of the main content
        const mainContent = document.querySelector('.main-content');
        if (mainContent && mainContent.firstChild) {
            mainContent.insertBefore(errorDiv, mainContent.firstChild);
        }
        
        // Remove error message after 5 seconds
        setTimeout(() => {
            if (errorDiv.parentNode) {
                errorDiv.parentNode.removeChild(errorDiv);
            }
        }, 5000);
    }

    // Add debug method
    debugExecution(executionSid) {
        console.log('=== Debug Execution ===');
        console.log('Execution SID:', executionSid);
        console.log('Selected Flow:', this.selectedFlow);
        console.log('Current executions:', this.executions);
        
        // Find the execution in current data
        const execution = this.executions.find(e => e.sid === executionSid);
        if (execution) {
            console.log('Found execution:', execution);
        } else {
            console.log('Execution not found in current data');
        }
    }
}

// Initialize the application when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new TwilioFlowHistory();
});
