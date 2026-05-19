import { useEffect, useState } from 'react'
import { Button, message, Modal, Select, Upload } from 'antd'
import { DownloadOutlined, EyeOutlined, ImportOutlined } from '@ant-design/icons'
import { ProTable } from '@ant-design/pro-components'
import type { ProColumns } from '@ant-design/pro-components'
import type { DefaultOrderSource } from '../lib/defaultOrderSourceApi'
import { defaultOrderSourceApi } from '../lib/defaultOrderSourceApi'
import type { SourceExportData } from '../lib/orderApi'

const ORDER_FIELDS = [
  { key: 'orderNo', label: '订单编号' },
  { key: 'deviceNo', label: '设备编号' },
  { key: 'productNo', label: '商品编号' },
  { key: 'productName', label: '商品名称' },
  { key: 'quantity', label: '商品数量', hasDefault: true, defaultLabel: '默认值为1' },
  { key: 'paidAmount', label: '实收金额' },
  { key: 'paymentStatus', label: '收款状态' },
  { key: 'paymentChannel', label: '收款渠道' },
  { key: 'paidAt', label: '支付时间' },
  { key: 'refundQuantity', label: '退货数量（选填/条件判断）', isConditionField: true },
  { key: 'refundAmount', label: '退款金额（选填）' },
]

function indexToExcelCol(index: number): string {
  let result = ''
  let num = index + 1
  while (num > 0) {
    num--
    result = String.fromCharCode((num % 26) + 'A'.charCodeAt(0)) + result
    num = Math.floor(num / 26)
  }
  return result
}

const EXCEL_COLUMNS = Array.from({ length: 52 }, (_, i) => ({
  value: indexToExcelCol(i),
  label: indexToExcelCol(i),
}))

const PREVIEW_COLUMNS = [
  { title: '订单编号', dataIndex: 'orderNo', key: 'orderNo' },
  { title: '设备编号', dataIndex: 'deviceNo', key: 'deviceNo' },
  { title: '商品编号', dataIndex: 'productNo', key: 'productNo' },
  { title: '商品名称', dataIndex: 'productName', key: 'productName' },
  { title: '商品数量', dataIndex: 'quantity', key: 'quantity' },
  { title: '实收金额', dataIndex: 'paidAmount', key: 'paidAmount' },
  { title: '收款状态', dataIndex: 'paymentStatus', key: 'paymentStatus' },
  { title: '收款渠道', dataIndex: 'paymentChannel', key: 'paymentChannel' },
  { title: '支付时间', dataIndex: 'paidAt', key: 'paidAt' },
  { title: '退货数量', dataIndex: 'refundQuantity', key: 'refundQuantity' },
  { title: '退款金额', dataIndex: 'refundAmount', key: 'refundAmount' },
]

export function PlatformDefaultOrderSources() {
  const [sources, setSources] = useState<DefaultOrderSource[]>([])
  const [loading, setLoading] = useState(true)
  const [editOpen, setEditOpen] = useState(false)
  const [editing, setEditing] = useState<DefaultOrderSource | null>(null)
  const [formValues, setFormValues] = useState<{
    sourceName: string
    fieldMapping: Record<string, string>
    stripQuotes: Record<string, boolean>
    refundQuantityCondition: {
      enabled: boolean
      conditionColumn: string
      operator: string
      compareValue: string
      resultType: string
      resultValue: string
    }
  }>({
    sourceName: '',
    fieldMapping: {},
    stripQuotes: {},
    refundQuantityCondition: {
      enabled: false,
      conditionColumn: '',
      operator: '=',
      compareValue: '',
      resultType: 'fixed',
      resultValue: '1',
    },
  })

  const [previewOpen, setPreviewOpen] = useState(false)
  const [previewSource, setPreviewSource] = useState<DefaultOrderSource | null>(null)
  const [previewData, setPreviewData] = useState<Record<string, any>[]>([])
  const [previewTotalRows, setPreviewTotalRows] = useState(0)
  const [previewLoading, setPreviewLoading] = useState(false)
  const [previewError, setPreviewError] = useState('')

  const [importOpen, setImportOpen] = useState(false)
  const [importPreviewData, setImportPreviewData] = useState<SourceExportData | null>(null)
  const [importLoading, setImportLoading] = useState(false)

  const loadSources = async () => {
    try {
      const data = await defaultOrderSourceApi.list()
      setSources(data)
    } catch (e: any) {
      message.error(e?.message || '加载默认来源配置失败')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadSources()
  }, [])

  const handleAdd = () => {
    setEditing(null)
    setFormValues({
      sourceName: '',
      fieldMapping: {},
      stripQuotes: {},
      refundQuantityCondition: {
        enabled: false,
        conditionColumn: '',
        operator: '=',
        compareValue: '',
        resultType: 'fixed',
        resultValue: '1',
      },
    })
    setEditOpen(true)
  }

  const handleEdit = (source: DefaultOrderSource) => {
    setEditing(source)
    setFormValues({
      sourceName: source.sourceName,
      fieldMapping: { ...source.fieldMapping },
      stripQuotes: { ...(source.stripQuotes || {}) },
      refundQuantityCondition: {
        enabled: false,
        conditionColumn: '',
        operator: '=',
        compareValue: '',
        resultType: 'fixed',
        resultValue: '1',
        ...(source.refundQuantityCondition || {}),
      },
    })
    setEditOpen(true)
  }

  const handleDelete = async (sourceId: string) => {
    Modal.confirm({
      title: '确认删除',
      content: '删除后无法恢复，是否继续？',
      onOk: async () => {
        try {
          await defaultOrderSourceApi.delete(sourceId)
          message.success('删除成功')
          loadSources()
        } catch (e: any) {
          message.error(e?.message || '删除失败')
        }
      },
    })
  }

  const handleSubmit = async () => {
    if (!formValues.sourceName.trim()) {
      message.error('请输入来源名称')
      return
    }
    if (Object.keys(formValues.fieldMapping).length === 0) {
      message.error('请至少配置一个字段映射')
      return
    }

    try {
      if (editing) {
        await defaultOrderSourceApi.update(editing.sourceId, {
          sourceName: formValues.sourceName,
          fieldMapping: formValues.fieldMapping,
          stripQuotes: formValues.stripQuotes,
          refundQuantityCondition: formValues.refundQuantityCondition,
        })
        message.success('更新成功')
      } else {
        await defaultOrderSourceApi.create({
          sourceName: formValues.sourceName,
          fieldMapping: formValues.fieldMapping,
          stripQuotes: formValues.stripQuotes,
          refundQuantityCondition: formValues.refundQuantityCondition,
        })
        message.success('创建成功')
      }
      setEditOpen(false)
      loadSources()
    } catch (e: any) {
      message.error(e?.message || (editing ? '更新失败' : '创建失败'))
    }
  }

  const handleFieldMappingChange = (fieldKey: string, csvColumn: string) => {
    setFormValues((prev) => ({
      ...prev,
      fieldMapping: {
        ...prev.fieldMapping,
        [fieldKey]: csvColumn,
      },
    }))
  }

  const handlePreview = (source: DefaultOrderSource) => {
    setPreviewSource(source)
    setPreviewData([])
    setPreviewTotalRows(0)
    setPreviewError('')
    setPreviewOpen(true)
  }

  const handlePreviewUpload = async (file: File) => {
    if (file.size > 1024 * 1024) {
      message.error('示例文件不能超过1MB')
      return false
    }
    if (!previewSource) return false

    setPreviewLoading(true)
    setPreviewError('')

    const reader = new FileReader()
    reader.onload = async (e) => {
      const csvData = e.target?.result as string
      try {
        const result = await defaultOrderSourceApi.parseCsv(previewSource.sourceId, csvData)
        const enrichedData = result.previewData.map((row) => ({
          orderNo: '',
          deviceNo: '',
          productNo: '',
          productName: '',
          quantity: '',
          paidAmount: '',
          paymentStatus: '',
          paymentChannel: '',
          paidAt: '',
          refundQuantity: '',
          refundAmount: '',
          ...row,
        }))
        setPreviewData(enrichedData)
        setPreviewTotalRows(result.totalRows)
      } catch {
        setPreviewError('解析失败，请检查文件格式')
      } finally {
        setPreviewLoading(false)
      }
    }
    reader.readAsText(file)
    return false
  }

  const handleExport = async (source: DefaultOrderSource) => {
    try {
      const response = await defaultOrderSourceApi.export(source.sourceId)
      if (response.ok) {
        const blob = await response.blob()
        const url = window.URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = `default_source_${source.sourceName.replace(/[^a-zA-Z0-9\u4e00-\u9fa5]/g, '_')}_${Date.now()}.json`
        document.body.appendChild(a)
        a.click()
        document.body.removeChild(a)
        window.URL.revokeObjectURL(url)
        message.success('导出成功')
      } else {
        const errorText = await response.text().catch(() => '')
        message.error(`导出失败: ${response.status} ${errorText}`)
      }
    } catch (e: any) {
      message.error(e?.message || '导出失败')
    }
  }

  const handleImportClick = () => {
    setImportPreviewData(null)
    setImportOpen(true)
  }

  const handleImportFile = async (file: File) => {
    if (!file.name.endsWith('.json')) {
      message.error('请选择 JSON 文件')
      return false
    }

    const reader = new FileReader()
    reader.onload = async (e) => {
      try {
        const content = e.target?.result as string
        const data = JSON.parse(content) as SourceExportData
        if (!data.sourceName || !data.fieldMapping) {
          throw new Error('无效的配置文件')
        }
        setImportPreviewData(data)
      } catch {
        message.error('解析配置文件失败，请检查文件格式')
      }
    }
    reader.readAsText(file)
    return false
  }

  const handleImportSubmit = async () => {
    if (!importPreviewData) {
      message.error('请先选择配置文件')
      return
    }

    setImportLoading(true)
    try {
      const result = await defaultOrderSourceApi.import(importPreviewData)
      if (result.success) {
        message.success('导入成功')
        setImportOpen(false)
        loadSources()
      }
    } catch (e: any) {
      message.error(e?.message || '导入失败')
    } finally {
      setImportLoading(false)
    }
  }

  const columns: ProColumns<DefaultOrderSource>[] = [
    { title: '来源名称', dataIndex: 'sourceName' },
    {
      title: '字段映射',
      dataIndex: 'fieldMapping',
      render: (_, record) => {
        const mapping = Object.entries(record.fieldMapping)
        if (mapping.length === 0) return '-'
        return (
          <div style={{ fontSize: 12 }}>
            {mapping.map(([key, value]) => {
              const field = ORDER_FIELDS.find((f) => f.key === key)
              return (
                <div key={key}>
                  {field?.label || key}: → {value}
                </div>
              )
            })}
          </div>
        )
      },
    },
    {
      title: '操作',
      valueType: 'option',
      render: (_, record) => [
        <a key="preview" onClick={() => handlePreview(record)}>
          <EyeOutlined /> 预览
        </a>,
        <a key="export" onClick={() => handleExport(record)}>
          <DownloadOutlined /> 导出
        </a>,
        <a key="edit" onClick={() => handleEdit(record)}>
          编辑
        </a>,
        <a key="delete" onClick={() => handleDelete(record.sourceId)} style={{ color: 'red' }}>
          删除
        </a>,
      ],
    },
  ]

  return (
    <div>
      <ProTable
        columns={columns}
        dataSource={sources}
        loading={loading}
        rowKey="sourceId"
        search={false}
        toolBarRender={() => [
          <Button key="add" type="primary" onClick={handleAdd}>
            新增默认来源配置
          </Button>,
          <Button key="import" icon={<ImportOutlined />} onClick={handleImportClick}>
            导入配置
          </Button>,
        ]}
      />

      <Modal
        title={editing ? '编辑默认来源配置' : '新增默认来源配置'}
        open={editOpen}
        onCancel={() => setEditOpen(false)}
        onOk={handleSubmit}
        width={600}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{ width: 100 }}>来源名称</div>
            <input
              value={formValues.sourceName}
              onChange={(e) => setFormValues((p) => ({ ...p, sourceName: e.target.value }))}
              style={{ flex: 1, padding: 6, border: '1px solid #d9d9d9', borderRadius: 6 }}
            />
          </div>

          <div>
            <label style={{ display: 'block', marginBottom: 8 }}>CSV字段映射</label>
            <p style={{ fontSize: 12, color: '#999', marginBottom: 12 }}>
              请指定CSV文件中的列（A、B、C...），对应到系统字段
            </p>

            {ORDER_FIELDS.map((field) => {
              const options = field.hasDefault
                ? [{ value: '__DEFAULT__', label: field.defaultLabel }, ...EXCEL_COLUMNS]
                : EXCEL_COLUMNS

              return (
                <div
                  key={field.key}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    marginBottom: 8,
                  }}
                >
                  <span style={{ width: 100 }}>{field.label}</span>
                  <span style={{ margin: '0 8px', color: '#999' }}>→</span>
                  <Select
                    value={formValues.fieldMapping[field.key] || undefined}
                    onChange={(value) => handleFieldMappingChange(field.key, value || '')}
                    placeholder="选择列"
                    style={{ flex: 1, marginRight: 8 }}
                    options={options}
                    showSearch
                    allowClear
                  />
                  <label
                    style={{
                      fontSize: 12,
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={formValues.stripQuotes?.[field.key] || false}
                      onChange={(e) =>
                        setFormValues((prev) => ({
                          ...prev,
                          stripQuotes: {
                            ...prev.stripQuotes,
                            [field.key]: e.target.checked,
                          },
                        }))
                      }
                    />
                    <span style={{ marginLeft: 4 }}>去引号</span>
                  </label>
                </div>
              )
            })}

            <div style={{ marginTop: 24, paddingTop: 16, borderTop: '1px solid #eee' }}>
              <label
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  marginBottom: 12,
                  cursor: 'pointer',
                }}
              >
                <input
                  type="checkbox"
                  checked={formValues.refundQuantityCondition.enabled}
                  onChange={(e) =>
                    setFormValues((prev) => ({
                      ...prev,
                      refundQuantityCondition: {
                        ...prev.refundQuantityCondition,
                        enabled: e.target.checked,
                      },
                    }))
                  }
                />
                <span style={{ marginLeft: 8, fontWeight: 'bold' }}>使用条件判断计算退货数量</span>
              </label>

              {formValues.refundQuantityCondition.enabled && (
                <div style={{ marginLeft: 24 }}>
                  <div style={{ display: 'flex', alignItems: 'center', marginBottom: 12 }}>
                    <span style={{ width: 80 }}>判断列</span>
                    <Select
                      value={formValues.refundQuantityCondition.conditionColumn || undefined}
                      onChange={(value) =>
                        setFormValues((prev) => ({
                          ...prev,
                          refundQuantityCondition: {
                            ...prev.refundQuantityCondition,
                            conditionColumn: value || '',
                          },
                        }))
                      }
                      placeholder="选择列"
                      style={{ width: 100, marginRight: 8 }}
                      options={EXCEL_COLUMNS}
                      showSearch
                      allowClear
                    />
                    <span style={{ marginRight: 8 }}>判断条件</span>
                    <Select
                      value={formValues.refundQuantityCondition.operator}
                      onChange={(value) =>
                        setFormValues((prev) => ({
                          ...prev,
                          refundQuantityCondition: {
                            ...prev.refundQuantityCondition,
                            operator: value || '=',
                          },
                        }))
                      }
                      style={{ width: 80, marginRight: 8 }}
                      options={[
                        { value: '=', label: '等于' },
                        { value: '!=', label: '不等于' },
                        { value: '>', label: '大于' },
                        { value: '>=', label: '大于等于' },
                        { value: '<', label: '小于' },
                        { value: '<=', label: '小于等于' },
                      ]}
                    />
                    <input
                      type="text"
                      value={formValues.refundQuantityCondition.compareValue}
                      onChange={(e) =>
                        setFormValues((prev) => ({
                          ...prev,
                          refundQuantityCondition: {
                            ...prev.refundQuantityCondition,
                            compareValue: e.target.value,
                          },
                        }))
                      }
                      placeholder="判断值"
                      style={{ width: 100, padding: '4px' }}
                    />
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', marginBottom: 8 }}>
                    <span style={{ width: 80 }}>满足条件时</span>
                    <Select
                      value={formValues.refundQuantityCondition.resultType}
                      onChange={(value) =>
                        setFormValues((prev) => ({
                          ...prev,
                          refundQuantityCondition: {
                            ...prev.refundQuantityCondition,
                            resultType: value || 'fixed',
                          },
                        }))
                      }
                      style={{ width: 100, marginRight: 8 }}
                      options={[
                        { value: 'fixed', label: '固定值' },
                        { value: 'column', label: '某列值' },
                      ]}
                    />
                    {formValues.refundQuantityCondition.resultType === 'fixed' ? (
                      <input
                        type="text"
                        value={formValues.refundQuantityCondition.resultValue}
                        onChange={(e) =>
                          setFormValues((prev) => ({
                            ...prev,
                            refundQuantityCondition: {
                              ...prev.refundQuantityCondition,
                              resultValue: e.target.value,
                            },
                          }))
                        }
                        placeholder="固定值"
                        style={{ width: 100, padding: '4px' }}
                      />
                    ) : (
                      <Select
                        value={formValues.refundQuantityCondition.resultValue || undefined}
                        onChange={(value) =>
                          setFormValues((prev) => ({
                            ...prev,
                            refundQuantityCondition: {
                              ...prev.refundQuantityCondition,
                              resultValue: value || '',
                            },
                          }))
                        }
                        placeholder="选择列"
                        style={{ width: 100 }}
                        options={EXCEL_COLUMNS}
                        showSearch
                        allowClear
                      />
                    )}
                    <span style={{ marginLeft: 8, fontSize: 12, color: '#999' }}>
                      （不满足条件时退货数量为0）
                    </span>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </Modal>

      <Modal title="预览解析" open={previewOpen} onCancel={() => setPreviewOpen(false)} footer={null} width={1000}>
        {!previewSource ? null : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <Upload beforeUpload={handlePreviewUpload} showUploadList={false} accept=".csv">
              <Button icon={<ImportOutlined />} loading={previewLoading}>
                上传CSV示例预览
              </Button>
            </Upload>
            {previewError ? <div style={{ color: '#ff4d4f' }}>{previewError}</div> : null}
            <div style={{ fontSize: 12, color: '#999' }}>共 {previewTotalRows} 行（仅展示前 5 行）</div>
            <ProTable
              columns={PREVIEW_COLUMNS as any}
              dataSource={previewData}
              rowKey={(_, i) => String(i)}
              search={false}
              pagination={false}
              toolBarRender={false}
              scroll={{ x: 1200 }}
            />
          </div>
        )}
      </Modal>

      <Modal
        title="导入默认来源配置"
        open={importOpen}
        onCancel={() => setImportOpen(false)}
        onOk={handleImportSubmit}
        confirmLoading={importLoading}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <Upload beforeUpload={handleImportFile} showUploadList={false} accept=".json">
            <Button icon={<ImportOutlined />}>选择JSON配置文件</Button>
          </Upload>
          {importPreviewData ? (
            <div style={{ fontSize: 12, color: '#666' }}>
              将导入：{importPreviewData.sourceName}
            </div>
          ) : null}
        </div>
      </Modal>
    </div>
  )
}
