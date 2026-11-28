const HTTP_METHODS = new Set(["GET", "POST", "PUT", "PATCH", "DELETE", "HEAD", "OPTIONS"]);
const PASCAL_CASE = /^[A-Z][A-Za-z0-9]*$/;
const MULTI_WORD_CAMEL = /^[a-z][a-z0-9]*([A-Z][a-z0-9]*)+$/;

const isFunction = (node) => node?.type === "ArrowFunctionExpression" || node?.type === "FunctionExpression";

// Function names must say what they do and to what: camelCase with at least two words (verb + subject).
export const descriptiveFunctionNames = {
  meta: {
    type: "suggestion",
    docs: { description: "Require function names that state the action and its subject, e.g. goToMarket, not go." },
    schema: [],
    messages: {
      vague: "Function name \"{{name}}\" is too vague. Name the action and its subject (verb + noun), e.g. \"goToMarket\" instead of \"go\".",
    },
  },
  create(context) {
    function check(id) {
      if (!id || id.type !== "Identifier") return;
      const { name } = id;
      if (HTTP_METHODS.has(name) || PASCAL_CASE.test(name) || MULTI_WORD_CAMEL.test(name)) return;
      context.report({ node: id, messageId: "vague", data: { name } });
    }

    return {
      FunctionDeclaration: (node) => check(node.id),
      VariableDeclarator: (node) => isFunction(node.init) && check(node.id),
      Property: (node) => isFunction(node.value) && !node.computed && check(node.key),
      MethodDefinition: (node) => node.kind === "method" && !node.computed && check(node.key),
    };
  },
};
