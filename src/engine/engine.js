export default class Engine {
    constructor(device, canvasContext, canvasFormat) {
        this.device = device;
        this.canvasContext = canvasContext;
        this.canvasFormat = canvasFormat;
    }

   static async getGPUDevice() {
    if (!navigator.gpu) {
        throw new Error("WebGPU is not supported in this browser.");
    }
    const adapter = await navigator.gpu.requestAdapter();
    if (!adapter) {
        throw new Error("Failed to get GPU adapter.");
    }
    const device = await adapter.requestDevice();
    return device;
   }

   static async initialize(canvas) {
    const device = await Engine.getGPUDevice();
    const canvasContext = canvas.getContext("webgpu");
    const canvasFormat = navigator.gpu.getPreferredCanvasFormat();
    canvasContext.configure({
        device: device,
        format: canvasFormat,
    });
    return new Engine(device, canvasContext, canvasFormat);
   }

   encodeRenderPass(drawCount, pipeLine, vertexBuffer) {
    const commandEncoder = this.device.createCommandEncoder();
    const renderPassDescriptor = {
        colorAttachments: [{
            view: this.canvasContext.getCurrentTexture().createView(),
            loadOp: "clear",
            clearValue: { r: 0, g: 0, b: 0, a: 1 },
            storeOp: "store",
        }],
    };
    const passEncoder = commandEncoder.beginRenderPass(renderPassDescriptor);
    passEncoder.setPipeline(pipeLine);
    passEncoder.setVertexBuffer(0, vertexBuffer);
    passEncoder.draw(drawCount, 1, 0, 0);
    passEncoder.end();

    return commandEncoder.finish();
   }

   async submitCommand(commandBuffer) {
    this.device.queue.submit([commandBuffer]);
   }

}