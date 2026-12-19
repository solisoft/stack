class HomeController < Controller
  def index
    @title = "Soli Stack — Build more. Use less CPU and RAM."
    @description = "Compare CPU per request and memory under load, then try Soli in your browser."
    @path = "/"
    @card = "og-stack.jpg"
  end

  def docs
    @title = "Why we built the six tools — Soli Stack Docs"
    @description = "Follow an order through the Soli stack and learn why we built each of the six tools."
    @path = "/docs"
    @card = "og-docs.jpg"
  end
end
