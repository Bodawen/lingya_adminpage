<template>
  <div class="rich-text-editor">
    <div ref="editorRef" class="editor-container"></div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount, watch } from 'vue'
import { ElMessage } from 'element-plus'

interface Props {
  modelValue: string
  height?: number
  placeholder?: string
}

interface Emits {
  (e: 'update:modelValue', value: string): void
  (e: 'upload', file: File): Promise<string>
}

const props = withDefaults(defineProps<Props>(), {
  height: 300,
  placeholder: '请输入内容...'
})

const emit = defineEmits<Emits>()

const editorRef = ref<HTMLElement>()
let editor: any = null

// 模拟富文本编辑器实现
// 在实际项目中，这里应该集成真正的富文本编辑器，如 Quill、TinyMCE 等
onMounted(() => {
  initEditor()
})

onBeforeUnmounted(() => {
  if (editor) {
    editor.destroy()
  }
})

const initEditor = () => {
  if (!editorRef.value) return
  
  // 创建简单的可编辑区域
  const editorContainer = document.createElement('div')
  editorContainer.contentEditable = 'true'
  editorContainer.style.cssText = `
    min-height: ${props.height}px;
    padding: 12px;
    border: 1px solid #dcdfe6;
    border-radius: 4px;
    outline: none;
    line-height: 1.6;
    font-size: 14px;
  `
  editorContainer.innerHTML = props.modelValue
  editorContainer.setAttribute('placeholder', props.placeholder)
  
  // 添加样式
  const style = document.createElement('style')
  style.textContent = `
    .editor-container [contenteditable]:empty:before {
      content: attr(placeholder);
      color: #c0c4cc;
      font-style: italic;
    }
    .editor-container [contenteditable]:focus {
      border-color: #409eff;
    }
  `
  document.head.appendChild(style)
  
  editorRef.value.appendChild(editorContainer)
  
  // 监听内容变化
  editorContainer.addEventListener('input', () => {
    emit('update:modelValue', editorContainer.innerHTML)
  })
  
  // 处理图片粘贴
  editorContainer.addEventListener('paste', async (e) => {
    const items = e.clipboardData?.items
    if (!items) return
    
    for (const item of items) {
      if (item.type.startsWith('image/')) {
        e.preventDefault()
        const file = item.getAsFile()
        if (file) {
          try {
            const url = await emit('upload', file)
            insertImage(editorContainer, url)
          } catch (error) {
            ElMessage.error('图片上传失败')
          }
        }
      }
    }
  })
  
  editor = {
    container: editorContainer,
    destroy: () => {
      editorContainer.remove()
      style.remove()
    }
  }
}

const insertImage = (container: HTMLElement, url: string) => {
  const img = document.createElement('img')
  img.src = url
  img.style.maxWidth = '100%'
  img.style.height = 'auto'
  
  const selection = window.getSelection()
  if (selection && selection.rangeCount > 0) {
    const range = selection.getRangeAt(0)
    range.insertNode(img)
    range.collapse(false)
  } else {
    container.appendChild(img)
  }
  
  emit('update:modelValue', container.innerHTML)
}

// 监听外部值变化
watch(
  () => props.modelValue,
  (newVal) => {
    if (editor && editor.container.innerHTML !== newVal) {
      editor.container.innerHTML = newVal
    }
  }
)
</script>

<style scoped>
.rich-text-editor {
  width: 100%;
}

.editor-container {
  width: 100%;
}
</style>